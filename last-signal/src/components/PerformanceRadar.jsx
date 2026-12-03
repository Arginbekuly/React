import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts'

export default function PerformanceRadar({ stats, accent }) {
  const data = Object.entries(stats).map(([stat,value]) => ({stat:stat[0].toUpperCase() + stat.slice(1),value}))
  return <div className="radar" role="img" aria-label="Mission system performance">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <RadarChart outerRadius="68%" data={data}>
        <PolarGrid stroke="#304353"/>
        <PolarAngleAxis dataKey="stat" tick={{fill:'#a0b0bf',fontSize:10}}/>
        <PolarRadiusAxis domain={[0,100]} tick={false} axisLine={false}/>
        <Radar dataKey="value" stroke={accent} fill={accent} fillOpacity={.22} isAnimationActive={false}/>
      </RadarChart>
    </ResponsiveContainer>
  </div>
}
