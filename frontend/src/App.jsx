import { useState, useEffect } from 'react'
import { Container, AppBar, Toolbar, Button } from '@mui/material'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'

import AddBlogForm from './components/AddBlogForm'
import Blog from './components/Blog'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import Togglable from './components/Togglable'

import blogService from './services/blogs'
import ErrorBoundary from './components/ErrorBoundary'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notif, setNotif] = useState(null)

  useEffect(() => {
    blogService.getAll().then((blogs) => {
      setBlogs(blogs.toSorted((a, b) => b.likes - a.likes))
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogAppUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const showNotif = (text, type) => {
    setNotif({ text, type })
    setTimeout(() => {
      setNotif(null)
    }, 5000)
  }

  const handleLogout = () => {
    setUser(null)
    window.localStorage.clear()
  }

  const style = { '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' } }

  const logInOut = () => {
    if (user) {
      return (
        <Button variant="text" color="white" onClick={handleLogout} sx={style}>
          logout
        </Button>
      )
    }
    return (
      <Button color="inherit" component={Link} to="/login" sx={style}>
        login
      </Button>
    )
  }

  const newBlog = () => {
    if (user) {
      return (
        <Button color="inherit" component={Link} to="/create" sx={style}>
          new blog
        </Button>
      )
    }
    return null
  }

  const likeBlog = (id) => {
    return async () => {
      const blog = blogs.find((blog) => blog.id === id)
      const newObj = { likes: blog.likes + 1 }
      const updatedBlogs = blogs.map((blog) =>
        blog.id === id ? { ...blog, ...newObj } : blog
      )
      blogService.update(id, newObj)
      setBlogs(updatedBlogs.toSorted((a, b) => b.likes - a.likes))
    }
  }

  const deleteBlog = async (id) => {
    const blog = blogs.find((blog) => blog.id === id)
    if (window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) {
      try {
        await blogService.remove(id)
        const updatedBlogs = blogs.filter((blog) => blog.id !== id)
        setBlogs(updatedBlogs.toSorted((a, b) => b.likes - a.likes))
      } catch (err) {
        showNotif(err.message, 'error')
      }
    }
  }

  const handleAddBlog = async (blogObject) => {
    try {
      const savedBlog = await blogService.create(blogObject)

      showNotif(
        `a new blog ${savedBlog.title} by ${savedBlog.author} added`,
        'success'
      )

      setBlogs(blogs.concat(savedBlog).toSorted((a, b) => b.likes - a.likes))
    } catch (err) {
      showNotif(err.message, 'error')
    }
  }

  return (
    <Router>
      <Container>
        <AppBar position="static">
          <Toolbar>
            <Button color="inherit" component={Link} to="/" sx={style}>
              blogs
            </Button>
            {newBlog()}
            {logInOut()}
          </Toolbar>
        </AppBar>

        <Notification notification={notif} />
        <ErrorBoundary>
          <Routes>
            <Route
              path="/blogs/:id"
              element={
                <Blog
                  blogs={blogs}
                  remove={deleteBlog}
                  like={likeBlog}
                  username={user && user.username}
                />
              }
            />
            <Route
              path="/"
              element={
                <BlogList blogs={blogs} setBlogs={setBlogs} user={user} />
              }
            />
            <Route
              path="/login"
              element={
                <LoginForm
                  user={user}
                  setUser={setUser}
                  showNotif={showNotif}
                />
              }
            />
            <Route
              path="/create"
              element={<AddBlogForm createBlog={handleAddBlog} />}
            />
            <Route path="*" element={<h2>404 not found</h2>} />
          </Routes>
        </ErrorBoundary>
      </Container>
    </Router>
  )
}

export default App
