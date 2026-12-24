import { describe, expect, it } from 'vitest'
import type { VaultBackend } from '@astra-lab-group/astra-dsh-vault'
import { LocalCredentialSource, resolveSpec } from '../src/index.ts'

/**
 * The same object is a vault backend, so a deployment that stores credentials
 * in this file can hand one store to both the credential seam and the harness
 * keyring. The suite pins that claim at the type level: if the source drifts
 * from the contract, this stops compiling.
 */

function source() {
  const launchEnvironment = {
    getFrom: () => undefined,
  }
  return new LocalCredentialSource({
    spec: resolveSpec({ path: '/tmp/astra-vault-backend-spec.yaml', watch: false }),
    launchEnvironment: (() => launchEnvironment) as never,
    logger: { info() {}, warn() {} },
    notify: { updated() {}, recordUpdated() {} },
  })
}

describe('the local store as a vault backend', () => {
  it('satisfies the vault backend contract', () => {
    const backend: VaultBackend = source()
    expect(backend.id).toBe('local')
    expect(backend.capabilities.operations).toContain('read')
    expect(backend.capabilities.operations).toContain('write')
  })

  it('lists what it stores and initialises without a store present', async () => {
    const backend: VaultBackend = source()
    await expect(backend.init()).resolves.toBeUndefined()
    await expect(backend.list?.()).resolves.toEqual([])
  })
})
