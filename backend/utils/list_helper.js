const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  if (blogs.length === 0) {
    return 0
  } else {
    return blogs[0].likes + totalLikes(blogs.slice(1))
  }
}

const favoriteBlog = (blogs) => {
  let max = -1
  let favorite = {}
  for (const blog of blogs) {
    if (blog.likes > max) {
      favorite = blog
      max = blog.likes
    }
  }
  return favorite
}

const mostBlogs = (blogs) => {
  const tracker = {}
  for (const blog of blogs) {
    if (blog.author in tracker) {
      tracker[blog.author] += 1
    } else {
      tracker[blog.author] = 1
    }
  }
  let max = -1
  let most = {}
  for (const author in tracker) {
    if (tracker[author] > max) {
      most = { author: author, blogs: tracker[author] }
      max = tracker[author]
    }
  }
  return most
}

const mostLikes = (blogs) => {
  const tracker = {}
  for (const blog of blogs) {
    if (blog.author in tracker) {
      tracker[blog.author] += blog.likes
    } else {
      tracker[blog.author] = blog.likes
    }
  }
  console.log(tracker)
  let max = -1
  let most = {}
  for (const author in tracker) {
    if (tracker[author] > max) {
      most = { author: author, likes: tracker[author] }
      max = tracker[author]
    }
  }
  return most
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
