import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import {
  Paper,
  Typography,
  Link,
  Button,
  Box,
  Stack,
  Divider,
} from '@mui/material'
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
    <Paper elevation={3} sx={{ p: 3 }}>
      <Stack spacing={2}>
        {/* Title */}
        <Typography variant="h5" fontWeight="bold">
          {blog.title}
        </Typography>

        {/* Meta */}
        <Typography variant="body2" color="text.secondary">
          by {blog.author}
        </Typography>

        <Link href={blog.url} target="_blank" rel="noopener">
          {blog.url}
        </Link>

        <Typography variant="body2" color="text.secondary">
          added by {blog.user.name}
        </Typography>

        {/* Likes + actions */}
        <Box display="flex" alignItems="center" gap={1}>
          <Typography>{blog.likes} likes</Typography>

          {username && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => like(id)}
            >
              Like
            </Button>
          )}

          {username === blog.user.username && deleteButton()}
        </Box>

        <Divider />

        {/* Comments */}
        <Typography variant="h6">Comments</Typography>

        <CommentForm id={id} />

        <Box component="ul" sx={{ pl: 2, m: 0 }}>
          {blog.comments.map(comment => (
            <Typography component="li" key={comment} variant="body2">
              {comment}
            </Typography>
          ))}
        </Box>
      </Stack>
    </Paper>
  )
}

export default Blog
