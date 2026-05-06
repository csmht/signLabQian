interface ChoiceItem {
  label: string
  content: string
}

export function getChoiceItems(choices?: string): ChoiceItem[] {
  if (!choices) return []

  try {
    const parsed = JSON.parse(choices) as Record<string, string>
    return Object.entries(parsed)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([label, content]) => ({ label, content }))
  } catch {
    return []
  }
}
