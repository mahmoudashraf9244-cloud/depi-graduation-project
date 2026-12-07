export function parseProductDescription(description: string) {
  const paragraphs: string[] = []
  const attributes: { label: string; value: string }[] = []
  for (const row of description.split(/\r?\n/)) {
    const cells = row.split('\t').map((cell) => cell.trim())
    const label = cells[0] ?? ''
    const value = cells.slice(1).filter(Boolean).join(' ')
    if (label && value) {
      attributes.push({ label, value })
    } else {
      const text = row
        .trim()
        .replace(/\|\s*:/g, ':')
        .replace(/^ShellFabric\d*\s*/i, '')
        .trim()
      if (text) paragraphs.push(text)
    }
  }
  return { paragraphs, attributes }
}

export function productHeading(name: string) {
  const withConfiguration = name.match(/^(.*?)\s+with\s+(.+)$/i)
  if (withConfiguration && (name.length > 80 || withConfiguration[2].length > 24)) {
    return { title: withConfiguration[1], configuration: withConfiguration[2] }
  }
  const screenConfiguration = name.match(/^(.*?Laptop.*?)\s+(\d{2}(?:\.\d+)?[ -]Inch\b.*)$/i)
  if (screenConfiguration)
    return { title: screenConfiguration[1], configuration: screenConfiguration[2] }
  const offer = name.indexOf(' - WE Offer')
  if (offer > 0) return { title: name.slice(0, offer), configuration: name.slice(offer + 3) }
  return { title: name, configuration: '' }
}
