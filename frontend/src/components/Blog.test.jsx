import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Blog from './Blog'
import { expect } from 'vitest'

const blogs = [
  {
    title: 'blog title',
    author: 'blog author',
    url: 'blog url',
    likes: 5,
    user: {
      username: 'sneaky',
      name: 'Matthew',
    },
    id: '123',
  },
]

test('renders correct content for unauthenticated users', () => {
  render(
    <MemoryRouter initialEntries={['/blogs/123']}>
      <Routes>
        <Route
          path="/blogs/:id"
          element={<Blog blogs={blogs} like={() => null} remove={() => null} />}
        />
      </Routes>
    </MemoryRouter>
  )
  const likebutton = screen.queryByRole('button', { name: 'like' })
  const removebutton = screen.queryByRole('button', { name: 'remove' })
  expect(likebutton).toBeNull()
  expect(removebutton).toBeNull()

  const element = screen.getByText('blog author', { exact: false })
  expect(element).toBeDefined()
  assert(element.textContent.includes('blog title'))
  assert(element.textContent.includes('blog author'))
  assert(element.textContent.includes('blog url'))
  assert(element.textContent.includes('5 likes'))
})

test('renders correct content for non-author users', () => {
  render(
    <MemoryRouter initialEntries={['/blogs/123']}>
      <Routes>
        <Route
          path="/blogs/:id"
          element={
            <Blog
              blogs={blogs}
              username="notsneaky"
              like={() => null}
              remove={() => null}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  )
  const likebutton = screen.queryByRole('button', { name: 'like' })
  const removebutton = screen.queryByRole('button', { name: 'remove' })
  expect(likebutton).toBeDefined()
  expect(removebutton).toBeNull()

  const element = screen.getByText('blog author', { exact: false })
  expect(element).toBeDefined()
  assert(element.textContent.includes('blog title'))
  assert(element.textContent.includes('blog author'))
  assert(element.textContent.includes('blog url'))
  assert(element.textContent.includes('5 likes'))
})

test('renders correct content for the author', () => {
  render(
    <MemoryRouter initialEntries={['/blogs/123']}>
      <Routes>
        <Route
          path="/blogs/:id"
          element={
            <Blog
              blogs={blogs}
              username="sneaky"
              like={() => null}
              remove={() => null}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  )
  const likebutton = screen.queryByRole('button', { name: 'like' })
  const removebutton = screen.queryByRole('button', { name: 'remove' })
  expect(likebutton).toBeDefined()
  expect(removebutton).toBeDefined()

  const element = screen.getByText('blog author', { exact: false })
  expect(element).toBeDefined()
  assert(element.textContent.includes('blog title'))
  assert(element.textContent.includes('blog author'))
  assert(element.textContent.includes('blog url'))
  assert(element.textContent.includes('5 likes'))
})
