function splitExtension(name: string): [base: string, ext: string] {
  const dotIndex = name.lastIndexOf('.')
  if (dotIndex <= 0) return [name, '']
  return [name.slice(0, dotIndex), name.slice(dotIndex)]
}

export function resolveUniqueName(desiredName: string, takenNames: Iterable<string>): string {
  const taken = new Set(Array.from(takenNames, (n) => n.toLowerCase()))
  if (!taken.has(desiredName.toLowerCase())) return desiredName

  const [base, ext] = splitExtension(desiredName)
  let counter = 1
  let candidate = `${base} (${counter})${ext}`
  while (taken.has(candidate.toLowerCase())) {
    counter += 1
    candidate = `${base} (${counter})${ext}`
  }
  return candidate
}
