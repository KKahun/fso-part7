import { create } from 'zustand'
import blogService from './services/blogs'
import userService from './services/users'

let timeoutId

const useNotificationStore = create((set) => ({
  notif: null,
  setNotif: (message, type) => {
    clearTimeout(timeoutId)
    set({ notif: { text: message, type } })
    timeoutId = setTimeout(() => set(() => ({ notif: null })), 5000)
  },
}))

const useUsersStore = create((set) => ({
  users: null,
  initialize: async () => {
    const users = await userService.getAll()
    set({ users })
  },
}))

const useBlogStore = create((set, get) => ({
  blogs: [],
  user: null,
  setUser: (newUser) => set({ user: newUser }),
  actions: {
    like: async (id) => {
      const blog = get().blogs.find((a) => a.id === id)
      await blogService.update(id, { ...blog, likes: blog.likes + 1 })
      const updatedBlog = await blogService.getOne(id)
      set((state) => {
        const incremented = state.blogs.map((blog) =>
          blog.id === id ? updatedBlog : blog
        )
        return { blogs: incremented.toSorted((a, b) => b.likes - a.likes) }
      })
      useNotificationStore
        .getState()
        .setNotif(`Liked ${updatedBlog.title}`, 'success')
    },
    create: async (blog) => {
      const newBlog = await blogService.create(blog)
      set((state) => ({ blogs: state.blogs.concat(newBlog) }))
      useNotificationStore
        .getState()
        .setNotif(`Created ${newBlog.title}`, 'success')
    },
    initialize: async () => {
      const blogs = await blogService.getAll()
      set(() => ({ blogs: blogs.toSorted((a, b) => b.likes - a.likes) }))
    },
    remove: async (id) => {
      await blogService.remove(id)
      set((state) => ({ blogs: state.blogs.filter((b) => b.id !== id) }))
      useNotificationStore.getState().setNotif('Removed.', 'success')
    },
    comment: async (id, comment) => {
      const updatedBlog = await blogService.addComment(id, comment)
      set((state) => ({
        blogs: state.blogs.map((blog) => (blog.id === id ? updatedBlog : blog)),
      }))
      useNotificationStore
        .getState()
        .setNotif(`Comment '${comment}' added`, 'success')
    },
  },
}))

export const useBlogs = () => useBlogStore((state) => state.blogs)
export const useBlogActions = () => useBlogStore((state) => state.actions)
export const useUser = () => useBlogStore((state) => state.user)
export const useSetUser = () => useBlogStore((state) => state.setUser)

export const useNotif = () => useNotificationStore((state) => state.notif)
export const useSetNotif = () => useNotificationStore((state) => state.setNotif)

export const useUsers = () => useUsersStore((state) => state.users)
export const useInitializeUsers = () =>
  useUsersStore((state) => state.initialize)
