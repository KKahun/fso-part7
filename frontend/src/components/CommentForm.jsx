import { TextField, Button } from '@mui/material'

import { useBlogActions } from '../store'

import { useField } from '../hooks'

const LoginForm = ({ id }) => {
  const comment = useField()
  const { comment: addComment } = useBlogActions()

  return (
    <form>
      <TextField {...comment} />
      <Button
        type="button"
        variant="contained"
        onClick={() => addComment(id, comment.value)}
      >
        add comment
      </Button>
    </form>
  )
}

export default LoginForm
