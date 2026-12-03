const { once } = require("node:events");
const { randomUUID } = require("node:crypto");
const assert = require("node:assert/strict");
const { test } = require("node:test");
const app = require("../server");
const prisma = require("../src/config/database");

test("PetClinic workflows and role boundaries on PostgreSQL", async t => {
    assert.notEqual(process.env.NODE_ENV, "production");
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const base = "http://127.0.0.1:" + server.address().port + "/api/v1";
    const suffix = randomUUID();
    const users = [];
    const password = "Test-" + randomUUID();
    t.after(async () => {
        try {
            await prisma.$transaction(async db => {
                const pet = { ownerId: { in: users } };
                await db.reminderRead.deleteMany({ where: { userId: { in: users } } });
                await db.vaccination.deleteMany({ where: { pet } });
                await db.medicalRecord.deleteMany({ where: { pet } });
                await db.appointment.deleteMany({ where: { pet } });
                await db.pet.deleteMany({ where: pet });
                await db.veterinarian.deleteMany({ where: { userId: { in: users } } });
                await db.user.deleteMany({ where: { id: { in: users } } });
            });
        } finally {
            await new Promise(resolve => server.close(resolve));
            await prisma.$disconnect();
        }
    });

    async function call(method, path, expected, cookie, body, otherHeaders) {
        const response = await fetch(base + path, {
            method,
            headers: { ...(cookie && { Cookie: cookie }), ...(body && { "Content-Type": "application/json" }), ...otherHeaders },
            body: body && JSON.stringify(body)
        });
        const data = response.status === 204 ? null : await response.json();
        assert.equal(response.status, expected, method + " " + path + " " + JSON.stringify(data));
        return { data, headers: response.headers };
    }

    async function register(name) {
        const email = "test-" + name + "-" + suffix + "@petclinic.example";
        const { data, headers } = await call("POST", "/auth/register", 201, null, {
            fullName: "Test " + name, email, password, confirmPassword: password
        });
        users.push(data.user.id);
        const setCookie = headers.get("set-cookie");
        assert.match(setCookie, /HttpOnly/i);
        assert.equal(data.user.role, "OWNER");
        return { ...data.user, cookie: setCookie.split(";")[0] };
    }

    const petData = {
        name: "Test Pepper", species: "DOG", breed: "Border Collie", gender: "FEMALE",
        birthDate: "2022-04-05", weightKg: 16.3, notes: "Test patient"
    };
    const utcDate = days => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
    const futureSlot = offset => new Date(Math.ceil(Date.now() / 1800000) * 1800000 + (48 + offset) * 1800000).toISOString();
    const health = await call("GET", "/health", 200);
    assert.equal(health.data.database, "Connected");
    await call("GET", "/pets", 401);
    await call("POST", "/auth/google", 400, null, {});
    await call("POST", "/auth/google", process.env.GOOGLE_CLIENT_ID ? 401 : 503, null, { credential: "invalid-test-token" });
    const owner = await register("owner");
    const outsider = await register("outsider");
    const vet = await register("vet");
    const admin = await register("admin");
    await prisma.user.update({ where: { id: admin.id }, data: { role: "ADMIN" } });

    await t.test("Cookie auth, profile, and admin-controlled veterinarian directory", async () => {
        const login = await call("POST", "/auth/login", 200, null, { email: owner.email, password });
        assert.equal(login.data.user.id, owner.id);
        const profile = await call("PUT", "/users/profile", 200, owner.cookie, { fullName: "Updated Test Owner" });
        assert.equal(profile.data.user.fullName, "Updated Test Owner");
        await call("POST", "/pets", 403, owner.cookie, petData, { Origin: "https://untrusted.example" });
        await call("GET", "/admin/users", 403, outsider.cookie);
        await call("PATCH", "/admin/users/" + vet.id, 200, admin.cookie, { fullName: vet.fullName, role: "VET", enabled: true });
        const available = await call("GET", "/admin/users?availableVet=true&q=" + encodeURIComponent(vet.email), 200, admin.cookie);
        assert.equal(available.data.total, 1);
        await call("PATCH", "/admin/users/" + admin.id, 409, admin.cookie, { fullName: admin.fullName, role: "OWNER", enabled: true });
    });

    const createdVet = (await call("POST", "/admin/veterinarians", 201, admin.cookie, {
        userId: vet.id, specialty: "Test dentistry", bio: "Test veterinarian for integration scenarios.", active: true
    })).data;
    const vetPath = "/veterinarians/" + createdVet.id;
    const publicVet = await call("GET", vetPath, 200);
    assert.equal(publicVet.data.user.email, undefined);
    assert.equal((await call("GET", "/veterinarians?q=Test%20dentistry", 200)).data.total, 1);
    await call("PUT", "/admin" + vetPath, 200, admin.cookie, {
        specialty: "Test surgery", bio: createdVet.bio, active: true
    });

    let pet;
    await t.test("Pet CRUD, ownership, search, five filters, and pagination", async () => {
        await call("POST", "/pets", 400, owner.cookie, { ...petData, weightKg: -1 });
        pet = (await call("POST", "/pets", 201, owner.cookie, petData)).data;
        const second = (await call("POST", "/pets", 201, owner.cookie, {
            ...petData, name: "Test Rose", species: "CAT", breed: "Domestic Shorthair", weightKg: 4.1
        })).data;
        const filters = "/pets?q=pepper&species=DOG&breed=collie&gender=FEMALE&ageMin=1&ageMax=12&weightMin=16&weightMax=17";
        assert.deepEqual((await call("GET", filters, 200, owner.cookie)).data.items.map(item => item.id), [pet.id]);
        const sorted = (await call("GET", "/pets?sort=name&order=desc&limit=1&page=2", 200, owner.cookie)).data;
        assert.equal(sorted.total, 2);
        assert.equal(sorted.items[0].id, pet.id);
        const byWeight = await call("GET", "/pets?sort=weightKg&order=asc&limit=1", 200, owner.cookie);
        assert.equal(byWeight.data.items[0].id, second.id);
        await call("GET", "/pets?sort=ownerId", 400, owner.cookie);
        assert.equal((await call("GET", "/pets", 200, outsider.cookie)).data.total, 0);
        await call("GET", "/pets/" + pet.id, 404, outsider.cookie);
        await call("GET", "/pets/" + pet.id, 404, vet.cookie);
        await call("PUT", "/pets/" + pet.id, 404, outsider.cookie, petData);
        await call("PUT", "/pets/" + pet.id, 200, owner.cookie, { ...petData, notes: "Updated" });
        await call("DELETE", "/pets/" + pet.id, 404, outsider.cookie);
    });

    const petPath = "/pets/" + pet.id;
    const booking = { petId: pet.id, veterinarianId: createdVet.id, startsAt: futureSlot(0), reason: "Test wellness visit" };
    const appointment = (await call("POST", "/appointments", 201, owner.cookie, booking)).data;
    const appointmentPath = "/appointments/" + appointment.id + "/status";

    await t.test("Booking conflicts, appointment transitions and patient access", async () => {
        const raceBooking = { ...booking, startsAt: futureSlot(2) };
        const availability = "/appointments/availability?" + new URLSearchParams({
            petId: pet.id, veterinarianId: createdVet.id, from: booking.startsAt, to: futureSlot(4)
        });
        await call("GET", availability, 404, outsider.cookie);
        await call("GET", availability, 403, vet.cookie);
        await call("GET", "/appointments/availability?petId=0", 400, owner.cookie);
        const slots = (await call("GET", availability, 200, owner.cookie)).data.slots;
        assert.equal(slots[0].state, "BOOKED");
        assert.equal(slots[2].state, "AVAILABLE");
        assert.deepEqual(Object.keys(slots[0]).sort(), ["startsAt", "state"]);
        const contenders = await Promise.allSettled([
            call("POST", "/appointments", 201, owner.cookie, raceBooking),
            call("POST", "/appointments", 201, owner.cookie, raceBooking)
        ]);
        assert.equal(contenders.filter(item => item.status === "fulfilled").length, 1);
        const rejected = contenders.find(item => item.status === "rejected");
        assert.equal(rejected.reason.actual, 409);
        const extra = contenders.find(item => item.status === "fulfilled").value.data;
        await call("PATCH", "/appointments/" + extra.id + "/status", 200, vet.cookie, { status: "REJECTED" });
        const cancelled = await call("POST", "/appointments", 201, owner.cookie, raceBooking);
        await call("PATCH", "/appointments/" + cancelled.data.id + "/status", 200, owner.cookie, { status: "CANCELLED" });
        assert.equal((await call("GET", availability, 200, owner.cookie)).data.slots[2].state, "AVAILABLE");
        await call("POST", "/appointments", 409, owner.cookie, booking);
        await call("DELETE", petPath, 409, owner.cookie);
        await call("DELETE", "/admin" + vetPath, 409, admin.cookie);
        await call("PATCH", appointmentPath, 409, owner.cookie, { status: "CONFIRMED" });
        await call("PATCH", appointmentPath, 404, outsider.cookie, { status: "CANCELLED" });
        await call("GET", petPath, 404, vet.cookie);
        await call("PATCH", appointmentPath, 200, vet.cookie, { status: "CONFIRMED" });
        await call("GET", petPath, 200, vet.cookie);
        await call("PATCH", appointmentPath, 409, vet.cookie, { status: "COMPLETED" });
        await prisma.appointment.update({ where: { id: appointment.id }, data: { startsAt: new Date(Date.now() - 3600000) } });
        await call("PATCH", appointmentPath, 200, vet.cookie, { status: "COMPLETED" });
        assert.equal((await call("GET", "/appointments", 200, outsider.cookie)).data.total, 0);
    });

    await t.test("Appointment status notices are persistent and private", async () => {
        const result = (await call("GET", "/notifications", 200, owner.cookie)).data;
        assert.deepEqual(result.appointments.map(item => item.status).sort(), ["COMPLETED", "CONFIRMED", "REJECTED"]);
        assert.equal(result.unread, 3);
        const notice = result.appointments.find(item => item.status === "CONFIRMED");
        assert.equal(notice.appointmentId, appointment.id);
        assert.equal((await call("GET", "/appointments?appointmentId=" + notice.appointmentId, 200, owner.cookie)).data.total, 1);
        assert.equal((await call("GET", "/appointments?appointmentId=" + notice.appointmentId, 200, outsider.cookie)).data.total, 0);
        assert.equal((await call("GET", "/notifications", 200, outsider.cookie)).data.appointments.length, 0);
        const readPath = "/notifications/appointments/" + notice.id + "/read";
        await call("PATCH", readPath, 404, outsider.cookie);
        await call("PATCH", readPath, 204, owner.cookie);
        await call("PATCH", readPath, 204, owner.cookie);
        const refreshed = (await call("GET", "/notifications", 200, owner.cookie)).data;
        assert.equal(refreshed.appointments.find(item => item.id === notice.id).read, true);
        assert.equal(refreshed.unread, 2);
    });

    await t.test("Veterinary history, latest-dose reminders, and PostgreSQL dashboards", async () => {
        const recordPath = petPath + "/medical-records";
        const vaccinePath = petPath + "/vaccinations";
        const record = { visitDate: utcDate(0), diagnosis: "Routine wellness", treatment: "Continue exercise and feeding plan" };
        await call("POST", recordPath, 403, owner.cookie, record);
        const created = await call("POST", recordPath, 201, vet.cookie, record);
        await call("PUT", recordPath + "/" + created.data.id, 200, vet.cookie, { ...record, notes: "Reviewed" });
        assert.equal((await call("GET", recordPath, 200, owner.cookie)).data.total, 1);
        await call("GET", recordPath, 404, outsider.cookie);
        const due = await call("POST", vaccinePath, 201, vet.cookie, { vaccine: "Rabies", administeredOn: utcDate(-60), nextDueOn: utcDate(5) });
        await call("POST", vaccinePath, 201, vet.cookie, { vaccine: "Bordetella", administeredOn: utcDate(-60), nextDueOn: utcDate(-1) });
        const notifications = await call("GET", "/notifications", 200, owner.cookie);
        assert.equal(notifications.data.unread, 4);
        assert.deepEqual(notifications.data.items.map(item => item.state), ["OVERDUE", "UPCOMING"]);
        await call("PATCH", "/notifications/" + due.data.id + "/read", 404, outsider.cookie);
        await call("PATCH", "/notifications/" + due.data.id + "/read", 204, owner.cookie);
        assert.equal((await call("GET", "/notifications", 200, owner.cookie)).data.unread, 3);
        await call("POST", vaccinePath, 201, vet.cookie, { vaccine: "rabies", administeredOn: utcDate(0), nextDueOn: utcDate(180) });
        assert.equal((await call("GET", "/notifications", 200, owner.cookie)).data.items.length, 1);
        assert.equal((await call("GET", vaccinePath, 200, owner.cookie)).data.total, 3);
        const timelinePath = petPath + "/timeline";
        const timeline = (await call("GET", timelinePath, 200, owner.cookie)).data;
        assert.equal(timeline.total, 7);
        assert.deepEqual(new Set(timeline.items.map(item => item.kind)), new Set(["APPOINTMENT", "MEDICAL_RECORD", "VACCINATION"]));
        assert.equal(timeline.items.find(item => item.kind === "MEDICAL_RECORD").details, record.treatment);
        assert.equal(timeline.items.filter(item => item.title.toLowerCase() === "rabies" && item.nextDueOn).length, 1);
        assert.ok(timeline.items.every((item, index) => index === 0 || Date.parse(item.occurredAt) <= Date.parse(timeline.items[index - 1].occurredAt)));
        const secondPage = (await call("GET", timelinePath + "?page=2&limit=3", 200, owner.cookie)).data;
        assert.deepEqual(secondPage.items, timeline.items.slice(3, 6));
        assert.equal(secondPage.pages, 3);
        await call("GET", timelinePath, 200, vet.cookie);
        await call("GET", timelinePath, 404, outsider.cookie);
        const passportPath = petPath + "/passport";
        const passport = await call("GET", passportPath, 200, owner.cookie);
        assert.match(passport.headers.get("cache-control"), /no-store/);
        assert.equal(passport.data.pet.id, pet.id);
        assert.equal(passport.data.vaccinations.length, 3);
        assert.equal(passport.data.nextDoses.find(dose => dose.vaccine === "rabies").nextDueOn.slice(0, 10), utcDate(180));
        assert.equal(passport.data.nextDoses.filter(dose => dose.vaccine.toLowerCase() === "rabies").length, 1);
        await call("GET", passportPath, 200, vet.cookie);
        await call("GET", passportPath, 404, outsider.cookie);
        for (const account of [owner, vet, admin]) {
            const dashboard = (await call("GET", "/dashboard", 200, account.cookie)).data;
            assert.equal(dashboard.statistics.length, 4);
            assert.equal(dashboard.monthly.length, 6);
            assert.equal(dashboard.byStatus.length, 5);
            assert.ok(dashboard.byStatus.find(item => item.status === "COMPLETED").count >= 1);
        }
    });

    await t.test("Removal and account deactivation preserve history", async () => {
        await call("DELETE", petPath, 204, owner.cookie);
        await call("GET", petPath, 404, owner.cookie);
        assert.equal(await prisma.medicalRecord.count({ where: { petId: pet.id } }), 1);
        await call("DELETE", "/admin" + vetPath, 204, admin.cookie);
        await call("GET", vetPath, 404);
        await call("PATCH", "/admin/users/" + vet.id, 200, admin.cookie, { fullName: vet.fullName, role: "VET", enabled: false });
        await call("GET", "/auth/me", 401, vet.cookie);
        await call("POST", "/auth/login", 401, null, { email: vet.email, password });
        await call("POST", "/auth/logout", 200, owner.cookie);
    });
});
