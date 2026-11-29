import { LogPrefix } from '../constants'
import { formatLogMessage } from '../formatter'

describe('formatLogMessage', () => {
  it('formats strings and arrays', async () => {
    await expect(
      formatLogMessage(['System Information:', 'CPU: test'], 'INFO', 'Backend')
    ).resolves.toContain('System Information: CPU: test')
  })

  it('reports a rejected promise with its path and reason', async () => {
    const result = await formatLogMessage(
      [
        'System Information:',
        Promise.reject(new Error('GPU access not allowed'))
      ],
      'INFO',
      'Backend'
    )

    expect(result).toContain('System Information:')
    expect(result).toContain(
      '[Failed to format log message at message[1] (Promise rejected): Error: GPU access not allowed]'
    )
  })

  it('reports an unserializable object with its type', async () => {
    const circular: Record<string, unknown> = {}
    circular.self = circular

    const result = await formatLogMessage(circular, 'INFO', 'Backend')

    expect(result).toContain(
      '[Failed to format log message at message (could not format object Object):'
    )
  })

  it('reports unserializable primitives without rejecting', async () => {
    const result = await formatLogMessage(BigInt(1), 'INFO', 'Backend')

    expect(result).toContain(
      '[Failed to format log message at message (could not format bigint):'
    )
  })

  it('formats undefined without rejecting', async () => {
    await expect(
      formatLogMessage(undefined, 'INFO', 'Backend')
    ).resolves.toContain('undefined')
  })

  it('renders the level and prefix tags after a timestamp', async () => {
    const line = await formatLogMessage('message', 'ERROR', LogPrefix.Gog)
    expect(line).toMatch(
      /^\(\d{2}:\d{2}:\d{2}\) \[ERROR\]: +\[Gog\]: +message$/
    )
  })

  it('aligns messages after level tags of different lengths', async () => {
    const info = await formatLogMessage('message', 'INFO', LogPrefix.General)
    const warning = await formatLogMessage(
      'message',
      'WARNING',
      LogPrefix.General
    )

    expect(info.indexOf('message')).toBe(warning.indexOf('message'))
  })

  it('aligns messages after prefix tags of different lengths', async () => {
    const gog = await formatLogMessage('message', 'INFO', LogPrefix.Gog)
    const protocolHandler = await formatLogMessage(
      'message',
      'INFO',
      LogPrefix.ProtocolHandler
    )

    expect(gog.indexOf('message')).toBe(protocolHandler.indexOf('message'))
  })

  it('omits the prefix tag for the general prefix', async () => {
    const line = await formatLogMessage('message', 'INFO', LogPrefix.General)
    expect(line).not.toContain('[]:')
  })

  it('returns an empty string when the message is empty', async () => {
    await expect(formatLogMessage('', 'INFO', LogPrefix.Backend)).resolves.toBe(
      ''
    )
  })
})
