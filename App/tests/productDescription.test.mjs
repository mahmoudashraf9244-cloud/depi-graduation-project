import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseProductDescription, productHeading } from '../src/utils/productDescription.ts'

// Catch dropped catalog facts, collapsed multiline content and leaked tab separators.
test('keeps prose separate from labeled attributes and preserves values', () => {
  assert.deepEqual(
    parseProductDescription(
      'Soft cotton fabric\r\nMaterial\tCotton\nColour Name\tDark\tBlue\n\nWash cold',
    ),
    {
      paragraphs: ['Soft cotton fabric', 'Wash cold'],
      attributes: [
        { label: 'Material', value: 'Cotton' },
        { label: 'Colour Name', value: 'Dark Blue' },
      ],
    },
  )
})
test('cleans malformed catalog labels without inventing product facts', () => {
  assert.deepEqual(
    parseProductDescription(
      'Guest Network|: Separate access\nShellFabric1 Cotton 65% Polyester 35%\nMaterial\t\n\tCotton',
    ),
    {
      paragraphs: [
        'Guest Network: Separate access',
        'Cotton 65% Polyester 35%',
        'Material',
        'Cotton',
      ],
      attributes: [],
    },
  )
})
test('handles empty descriptions', () =>
  assert.deepEqual(parseProductDescription(' \n '), { paragraphs: [], attributes: [] }))

test('separates product model from a long configuration without losing facts', () => {
  assert.deepEqual(productHeading('IdeaPad 5 Laptop with 15.6 inch Core i5 8 GB RAM'), {
    title: 'IdeaPad 5 Laptop',
    configuration: '15.6 inch Core i5 8 GB RAM',
  })
  assert.deepEqual(productHeading('Woman Shawl'), { title: 'Woman Shawl', configuration: '' })
  assert.deepEqual(productHeading('Crew Neck Sweater with Color Block'), {
    title: 'Crew Neck Sweater with Color Block',
    configuration: '',
  })
})
