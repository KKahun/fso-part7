import { useState, useEffect } from 'react'
import { Container, AppBar, Toolbar, Button } from '@mui/material'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'

import AddBlogForm from './components/AddBlogForm'
import Blog from './components/Blog'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import Togglable from './components/Togglable'
import ErrorBoundary from './components/ErrorBoundary'
import User from './components/User'
import UsersList from './components/UsersList'

import blogService from './services/blogs'
import { getUser, removeUser } from './services/persistentUser'
import {
  useBlogActions,
  useUser,
  useSetUser,
  useInitializeUsers,
} from './store'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const user = useUser()
  const setUser = useSetUser()

  const { initialize } = useBlogActions()
  const initializeUsers = useInitializeUsers()

  useEffect(() => {
    initialize()
    initializeUsers()
  }, [initialize, initializeUsers])

  useEffect(() => {
    const loggedUserJSON = getUser()
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [setUser])

  const handleLogout = () => {
    setUser(null)
    removeUser()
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

  return (
    <Router>
      <Container>
        <AppBar position="static">
          <Toolbar>
            <Button color="inherit" component={Link} to="/" sx={style}>
              blogs
            </Button>
            <Button color="inherit" component={Link} to="/users" sx={style}>
              users
            </Button>
            {newBlog()}
            {logInOut()}
          </Toolbar>
        </AppBar>

        <Notification />
        <ErrorBoundary>
          <Routes>
            <Route
              path="/"
              element={
                <BlogList blogs={blogs} setBlogs={setBlogs} user={user} />
              }
            />
            <Route
              path="/blogs/:id"
              element={<Blog username={user && user.username} />}
            />
            <Route path="/users" element={<UsersList />} />
            <Route path="/users/:id" element={<User />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/create" element={<AddBlogForm />} />
            <Route path="*" element={<h2>404 not found</h2>} />
          </Routes>
        </ErrorBoundary>
      </Container>
    </Router>
  )
}

export default App
