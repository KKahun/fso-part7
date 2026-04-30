const assert = require('node:assert')
const bcrypt = require('bcrypt')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

let token

beforeEach(async () => {
  await Blog.deleteMany({})
  await Blog.insertMany(helper.initialBlogs)

  const user = await User.findOne({ username: 'root' })
  const userForToken = {
    username: user.username,
    id: user._id,
  }
  token = jwt.sign(userForToken, process.env.SECRET, { expiresIn: 60 * 60 })
})

test('blogs are returned as JSON', async () => {
  await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)
})

test('request all blogs', async () => {
  const response = await api.get('/api/blogs')
  assert.strictEqual(response.body.length, helper.initialBlogs.length)
})

test('has unique id field called id', async () => {
  const response = await api.get('/api/blogs')
  const ids = response.body.map((blog) => blog.id)
  assert.strictEqual(ids.length, helper.initialBlogs.length)
  assert.strictEqual(ids.length, [...new Set(ids)].length)
})

test('addition of a new blog', async () => {
  const newBlog = {
    title: 'Cool title',
    author: 'Big Bob',
    url: 'https://example.com',
    likes: 0,
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const blogsAtEnd = await helper.blogsInDb()
  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
})

test('default likes is 0', async () => {
  await Blog.deleteMany({})
  const newBlog = {
    title: 'Cool title',
    author: 'Big Bob',
    url: 'https://example.com',
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const blogsAtEnd = await helper.blogsInDb()
  assert.strictEqual(blogsAtEnd.length, 1)
  assert.strictEqual(blogsAtEnd[0].likes, 0)
})

test('fails if title or url are missing', async () => {
  const noTitle = {
    author: 'Big Bob',
    url: 'https://example.com',
  }
  const noURL = {
    title: 'Cool title',
    author: 'Big Bob',
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(noTitle)
    .expect(400)
  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(noURL)
    .expect(400)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

test('delete a blog', async () => {
  const newBlog = {
    title: 'Cool title',
    author: 'Big Bob',
    url: 'https://example.com',
    likes: 0,
  }

  const response = await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const blogsAtStart = await helper.blogsInDb()

  await api
    .delete(`/api/blogs/${response.body.id}`)
    .set('Authorization', `Bearer ${token}`)
    .expect(204)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(blogsAtStart.length - 1, blogsAtEnd.length)
})

test('modify a blog', async () => {
  const blogsAtStart = await helper.blogsInDb()
  const blogToModify = blogsAtStart[0]

  const newLikes = {
    likes: 8,
  }

  await api.put(`/api/blogs/${blogToModify.id}`).send(newLikes).expect(200)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(blogsAtEnd[0].likes, newLikes.likes)

  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

describe('when there are initially some users in db', () => {
  beforeEach(async () => {
    await User.deleteMany({})

    const hashPromises = helper.initialUsers.map(async (user) => {
      hash = await bcrypt.hash(user.password, 10)
      return {
        username: user.username,
        name: user.name,
        passwordHash: hash,
      }
    })

    const hashedUsers = await Promise.all(hashPromises)

    await User.insertMany(hashedUsers)
  })

  test('creation succeeds with a fresh username', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'mluukkai',
      name: 'Matti Luukkainen',
      password: 'salainen',
    }

    await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)

    const usernames = usersAtEnd.map((u) => u.username)
    assert(usernames.includes(newUser.username))
  })

  test('creation fails with proper statuscode and message if username already taken', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'root',
      name: 'Superuser',
      password: 'salainen',
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()
    assert(result.body.error.includes('expected `username` to be unique'))

    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('user GET request', async () => {
    const response = await api.get('/api/users')
    assert.strictEqual(response.body.length, helper.initialUsers.length)
  })

  test('creation fails if username is too short', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'ro',
      name: 'Superuser',
      password: 'salainen',
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)
    console.log('###')
    console.log(result.body.error)
    console.log('###')
    const usersAtEnd = await helper.usersInDb()
    assert(
      result.body.error.includes('shorter than the minimum allowed length')
    )

    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test.only('creation fails if password is too short', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'newuser',
      name: 'Superuser',
      password: 'be',
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()

    assert(
      result.body.error.includes('password must be at least 3 characters long')
    )
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })
})

after(async () => {
  await mongoose.connection.close()
})
