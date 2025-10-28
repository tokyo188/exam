import React from 'react'
import List from '@mui/material/List'
import Paper from '@mui/material/Paper'
import CircularProgress from '@mui/material/CircularProgress'
import TaskItem from './TaskItem'

export default function TaskList({ tasks, loading, onUpdate, onDelete }) {
  if (loading) return <CircularProgress />
  if (!tasks.length) return <Paper sx={{ p: 2 }}>No tasks found</Paper>

  return (
    <List>
      {tasks.map((task) => (
        <TaskItem key={task._id} task={task} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </List>
  )
}
