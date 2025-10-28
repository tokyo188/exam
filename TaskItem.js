import React, { useState } from 'react'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import IconButton from '@mui/material/IconButton'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import Checkbox from '@mui/material/Checkbox'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

export default function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [loading, setLoading] = useState(false)

  const toggleStatus = async () => {
    try {
      setLoading(true)
      await onUpdate(task._id, { status: task.status === 'Pending' ? 'Completed' : 'Pending' })
    } finally { setLoading(false) }
  }

  const saveEdit = async () => {
    if (!title.trim()) return
    setLoading(true)
    await onUpdate(task._id, { title: title.trim(), description: description.trim() })
    setEditing(false)
    setLoading(false)
  }

  const confirmDelete = async () => {
    const ok = window.confirm('Are you sure you want to delete this task?')
    if (!ok) return
    await onDelete(task._id)
  }

  return (
    <ListItem sx={{ borderBottom: '1px solid #eee' }}>
      <Checkbox checked={task.status === 'Completed'} onChange={toggleStatus} disabled={loading} />

      {!editing ? (
        <ListItemText
          primary={task.title}
          secondary={task.description || '—'}
          sx={{ mr: 2 }}
        />
      ) : (
        <Box sx={{ flexGrow: 1, display: 'flex', gap: 1 }}>
          <TextField value={title} onChange={(e) => setTitle(e.target.value)} fullWidth />
          <TextField value={description} onChange={(e) => setDescription(e.target.value)} sx={{ width: 300 }} />
        </Box>
      )}

      {!editing ? (
        <>
          <IconButton edge="end" aria-label="edit" onClick={() => setEditing(true)}>
            <EditIcon />
          </IconButton>
          <IconButton edge="end" aria-label="delete" onClick={confirmDelete}>
            <DeleteIcon />
          </IconButton>
        </>
      ) : (
        <>
          <Button onClick={saveEdit} disabled={loading}>Save</Button>
          <Button onClick={() => setEditing(false)}>Cancel</Button>
        </>
      )}
    </ListItem>
  )
}
