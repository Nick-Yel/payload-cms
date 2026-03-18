import { createLocalReq, getPayload } from 'payload'

import { seed } from '../src/endpoints/seed'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })
  const req = await createLocalReq({}, payload)

  await seed({ payload, req })

  console.log('Seed complete')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seed failed')
    console.error(error)
    process.exit(1)
  })
