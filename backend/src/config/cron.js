const { CronJob } = require('cron')

const job = new CronJob('*/14 * * * *', async () => {
  const base = process.env.FRONTEND_URL
  if (!base) {
    console.warn('frontend url is missing')
    return
  }
  let url
  try {
    url = new URL('health', base.endsWith('/') ? base : `${base}/`).href

  } catch (error) {
    console.error(`invalid frontend url ${error.message}`)
  }

  if (url.protocol !== 'http' && url.protocol !== 'https') {
    console.log('unsupported protocol')
  }
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) })
    if (res.ok) {
      console.log('Get resquest sent successfully')
    } else {
      console.log('failed get request')
    }
    await res.body?.cancel()
  } catch (e) {
    console.error(`error while sending request ${e}`)
  }



})

module.exports = job