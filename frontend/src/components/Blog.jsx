import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { Paper, Button } from '@mui/material'
import { useBlogs, useBlogActions } from '../store'
import CommentForm from './CommentForm'

const Blog = ({ username }) => {
  const navigate = useNavigate()
  const blogs = useBlogs()
  const { remove, like } = useBlogActions()

  const id = useParams().id
  const blog = blogs.find((b) => b.id === id)

  const deleteBlog = async () => {
    await remove(id)
    navigate('/')
  }

  const deleteButton = () => (
    <Button
      variant="outlined"
      onClick={deleteBlog}
      sx={{ p: 0.5, color: 'red' }}
    >
      remove
    </Button>
  )

  if (!blog) {
    return <h2>404 not found. invalid blog id</h2>
  }
  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <h2>{blog.title}</h2>
      by {blog.author}
      <br />
      <a href={blog.url}>{blog.url}</a>
      <br />
      added by {blog.user.name}
      <br />
      {blog.likes} likes
      <br />
      {username && (
        <Button variant="outlined" onClick={() => like(id)} sx={{ p: 0.5 }}>
          like
        </Button>
      )}
      {username === blog.user.username && deleteButton()}
      <h3>comments</h3>
      <CommentForm id={id} />
      <ul>
        {blog.comments.map((comment) => (
          <li key={comment}>{comment}</li>
        ))}
      </ul>
    </Paper>
  )
}

export default Blog
