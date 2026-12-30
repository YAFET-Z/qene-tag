import { lazy, Suspense, useEffect, useState } from 'react'
import ArtifactView from './artifact/ArtifactView'
import { useTheme } from './theme'

const MakerUploadView = lazy(() => import('./maker/MakerUploadView'))

function App() {
  const [hash, setHash] = useState(() => window.location.hash)
  const maker = hash === '#maker'
  const [makerMounted, setMakerMounted] = useState(() => maker)
  useTheme()

  useEffect(() => {
    if (maker) setMakerMounted(true)
  }, [maker])

  useEffect(() => {
    const sync = () => setHash(window.location.hash)
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  function backToArtifact() {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setHash('')
    requestAnimationFrame(() => document.getElementById('artifact-menu-trigger')?.focus({ preventScroll: true }))
  }

  return (
    <>
      {!maker && <ArtifactView />}
      {makerMounted && (
        <div hidden={!maker}>
          <Suspense fallback={null}>
            <MakerUploadView active={maker} onBack={backToArtifact} />
          </Suspense>
        </div>
      )}
    </>
  )
}

export default App
