import { useNavigate } from 'react-router-dom'
import { TextField, Button } from '@mui/material'
import { useBlogActions } from '../store'
import { useField } from '../hooks'

const AddBlogForm = () => {
  const title = useField('title')
  const author = useField('author')
  const url = useField('url')
  const navigate = useNavigate()
  const { create } = useBlogActions()

  const handleAddBlog = (event) => {
    event.preventDefault()
    create({
      title: title.value,
      author: author.value,
      url: url.value,
      likes: 0,
    })
    navigate('/')
  }
  return (
    <div>
      <h2>create new</h2>
      <form onSubmit={handleAddBlog}>
        <div>
          <TextField {...title} />
        </div>
        <div>
          <TextField {...author} />
        </div>
        <div>
          <TextField {...url} />
        </div>
        <Button type="submit" variant="contained" style={{ marginTop: 10 }}>
          create
        </Button>
      </form>
    </div>
  )
}

export default AddBlogForm
