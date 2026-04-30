import { Alert } from '@mui/material'

import { useNotif } from '../store'

const Notification = () => {
  const notif = useNotif()

  if (notif === null) {
    return null
  }

  return (
    <Alert
      style={{ marginTop: 10, marginBottom: 10 }}
      severity={notif.type}
    >
      {notif.text}
    </Alert>
  )
}

export default Notification
