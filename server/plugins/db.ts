import { migrate } from '../db/migrate'
import { DatabaseProvider } from '../db/connection'
import { seed } from '../db/seed'
import { getContainer } from '../container'

export default defineNitroPlugin(() => {
  const database = DatabaseProvider.getInstance()
  migrate(database.db)
  seed(database.db)
  getContainer()
})
