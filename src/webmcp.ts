type ToolDefinition = {
  name: string
  naturalLanguageProperties: {
    title: string
    description: string
    inputSchema: object
    outputSchema: object
    annotations: { readOnlyHint: boolean }
  }
  execute: () => Promise<unknown>
}

type RegistrationTarget = {
  registerTool: (tool: ToolDefinition, options?: { signal: AbortSignal }) => Promise<void> | void
}

type LegacyRegistrationTarget = {
  registerTool: (tool: object, options?: { signal: AbortSignal }) => Promise<void> | void
}

export function registerProfileTool(): void {
  const manager = (window as Window & { toolManager?: RegistrationTarget }).toolManager
  const legacy = (document as Document & { modelContext?: LegacyRegistrationTarget }).modelContext
  if (!manager?.registerTool && !legacy?.registerTool) return

  const controller = new AbortController()
  const properties = {
    title: 'Read Prashanth G’s public profile',
    description: 'Returns the publicly listed background, skills, and contact links for Prashanth G.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    outputSchema: { type: 'object' },
    annotations: { readOnlyHint: true },
  }
  const execute = async () => {
    const response = await fetch('/api/profile.json', { signal: controller.signal })
    if (!response.ok) throw new Error('The public profile is currently unavailable.')
    return response.json() as Promise<unknown>
  }

  try {
    const registration = manager?.registerTool
      ? manager.registerTool({ name: 'get_public_profile', naturalLanguageProperties: properties, execute }, { signal: controller.signal })
      : legacy!.registerTool({
          name: 'get_public_profile',
          title: properties.title,
          description: properties.description,
          inputSchema: properties.inputSchema,
          annotations: properties.annotations,
          execute: async () => ({ content: [{ type: 'text', text: JSON.stringify(await execute()) }] }),
        }, { signal: controller.signal })
    void Promise.resolve(registration).catch(() => {})
    window.addEventListener('pagehide', () => controller.abort(), { once: true })
  } catch {
    // Unsupported or disabled browser implementations must not interrupt the site.
  }
}
