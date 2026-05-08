import { Cell, Pie, PieChart } from 'recharts'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { VEHICLE_STATUS_LABEL, type VehicleStatus } from '@/types/vehicle'

const STATUS_COLOR: Record<VehicleStatus, string> = {
  in_use: 'hsl(var(--chart-1))',
  available: 'hsl(var(--chart-2))',
  in_maintenance: 'hsl(var(--chart-4))',
  retired: 'hsl(var(--chart-3))',
}

const config: ChartConfig = {
  count: { label: '數量' },
  in_use: { label: VEHICLE_STATUS_LABEL.in_use, color: STATUS_COLOR.in_use },
  available: { label: VEHICLE_STATUS_LABEL.available, color: STATUS_COLOR.available },
  in_maintenance: { label: VEHICLE_STATUS_LABEL.in_maintenance, color: STATUS_COLOR.in_maintenance },
  retired: { label: VEHICLE_STATUS_LABEL.retired, color: STATUS_COLOR.retired },
}

interface StatusChartProps {
  data: Array<{ status: VehicleStatus; count: number }>
}

export default function StatusChart({ data }: StatusChartProps) {
  const chartData = data.map((d) => ({
    status: d.status,
    label: VEHICLE_STATUS_LABEL[d.status],
    count: d.count,
    fill: STATUS_COLOR[d.status],
  }))

  return (
    <ChartContainer config={config} className="mx-auto aspect-square max-h-[320px]">
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
        <Pie data={chartData} dataKey="count" nameKey="label" innerRadius={50} outerRadius={100}>
          {chartData.map((entry) => (
            <Cell key={entry.status} fill={entry.fill} />
          ))}
        </Pie>
        <ChartLegend content={<ChartLegendContent nameKey="label" />} />
      </PieChart>
    </ChartContainer>
  )
}
