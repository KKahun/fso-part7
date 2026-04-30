import { useParams } from 'react-router-dom'
import { Paper, Button } from '@mui/material'
import { useUsers } from '../store'

const User = () => {
  const users = useUsers()

  const id = useParams().id
  const user = users.find((b) => b.id === id)

  if (!user) {
    return <h2>404 not found. invalid blog id</h2>
  }

  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <h2>{user.name}</h2>
      <h4>added blogs</h4>
      <ul>
        {user.blogs.map((blog) => (
          <li key={blog.id}>{blog.title}</li>
        ))}
      </ul>
    </Paper>
  )
}

export default User
