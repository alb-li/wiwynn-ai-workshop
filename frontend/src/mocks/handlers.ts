import { activityLogHandlers } from '@/mocks/handlers.activity-log'
import { authHandlers } from '@/mocks/handlers.auth'
import { employeeHandlers } from '@/mocks/handlers.employees'
import { statsHandlers } from '@/mocks/handlers.stats'
import { vehicleHandlers } from '@/mocks/handlers.vehicles'

export const handlers = [
  ...authHandlers,
  ...vehicleHandlers,
  ...employeeHandlers,
  ...statsHandlers,
  ...activityLogHandlers,
]
