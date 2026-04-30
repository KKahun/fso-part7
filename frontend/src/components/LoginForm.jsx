import loginService from '../services/login'
import blogService from '../services/blogs'
import { saveUser } from '../services/persistentUser'
import { useNavigate } from 'react-router-dom'
import { TextField, Button } from '@mui/material'

import { useSetNotif, useUser, useSetUser } from '../store'

import { useField } from '../hooks'

const LoginForm = () => {
  const username = useField()
  const password = useField()
  const user = useUser()
  const setUser = useSetUser()
  const setNotif = useSetNotif()

  const navigate = useNavigate()

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const user = await loginService.login({
        username: username.value,
        password: password.value,
      })

      saveUser(user)
      blogService.setToken(user.token)
      setUser(user)
      navigate('/')
    } catch {
      setNotif('wrong username or password', 'error')
    }
  }

  if (user) {
    return <h2>already logged in</h2>
  }
  return (
    <div>
      <h2>log in to application</h2>
      <form onSubmit={handleLogin}>
        <div>
          <TextField {...username} />
        </div>
        <div>
          <TextField {...password} type="password" />
        </div>
        <button type="submit">login</button>
      </form>
    </div>
  )
}

export default LoginForm
