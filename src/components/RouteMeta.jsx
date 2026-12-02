import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { getRouteMeta } from '@/utils/routeMeta'

function setMeta(name, content) {
  let tag = document.head.querySelector(`meta[name="${name}"]`)
  if (!content) {
    tag?.remove()
    return
  }
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute('name', name)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setCanonical(href) {
  const link = document.head.querySelector('link[rel="canonical"]')
  if (!link) return
  if (href) link.setAttribute('href', href)
  else link.removeAttribute('href')
}

// Atualiza título, descrição, canonical e robots conforme a rota aberta.
export function RouteMeta({ loggedIn }) {
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = getRouteMeta(pathname, { loggedIn })
    document.title = meta.title
    setMeta('description', meta.description)
    setMeta('robots', meta.robots === 'index,follow' ? '' : meta.robots)
    setCanonical(meta.canonical)
  }, [pathname, loggedIn])

  return null
}
