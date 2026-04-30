import { create } from 'zustand'
import blogService from './services/blogs'

let timeoutId

const useNotificationStore = create(set => ({
  notif: { text: 'test', type: 'error' },
  setNotif: (message, type) => {
    clearTimeout(timeoutId)
    set({ notif: { text: message, type } })
    timeoutId = setTimeout(() => set(() => ({ notif: null })), 5000)
  }
}))
/*
const useAnecdoteStore = create((set, get) => ({
  anecdotes: [],
  filter: '',
  actions: {
    vote: async (id) => {
      const anecdote = get().anecdotes.find(a => a.id === id)
      const updatedAnecdote = await anecdoteService.update({ ...anecdote, votes: anecdote.votes + 1 })
      set(state => {
        const incremented = state.anecdotes.map(anecdote =>
          anecdote.id === id ? updatedAnecdote : anecdote
        )
        return { anecdotes: incremented.toSorted((a, b) => b.votes - a.votes) }
      })
      useNotificationStore.getState().setNotif(`Voted for ${updatedAnecdote.content}`)
    },
    create: async (anecdote) => {
      const newAnecdote = await anecdoteService.createNew(anecdote)
      set(state => ({ anecdotes: state.anecdotes.concat(newAnecdote) }))
    },
    initialize: async () => {
      const anecdotes = await anecdoteService.getAll()
      set(() => ({ anecdotes:  anecdotes.toSorted((a, b) => b.votes - a.votes) }))
    },
    setFilter: filter => set(() => ({ filter })),
    remove: async (id) => {
      await anecdoteService.remove(id)
      set(state => ({ anecdotes: state.anecdotes.filter(a => a.id !== id) }))
    }
  },
}))

export const useAnecdotes = () => {
  const anecdotes = useAnecdoteStore((state) => state.anecdotes)
  const filter = useAnecdoteStore((state) => state.filter)
  return anecdotes.filter(anecdote => anecdote.content.includes(filter))
}
export const useAnecdoteActions = () => useAnecdoteStore((state) => state.actions)
*/

export const useNotif = () => useNotificationStore(state => state.notif)
export const useSetNotif = () => useNotificationStore((state) => state.setNotif)

export default useNotificationStore