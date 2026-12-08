function App() {
  return (
    <>
      <header className="app-header">
        <a className="brand" href="/">
          <img src="/icono.png" alt="" />
          CareMe
        </a>
        <span>Panel administrativo</span>
      </header>

      <main className="app-main">
        <section className="card" style={{ padding: 24 }}>
          <h1>Solicitudes de mantenimiento</h1>
        </section>
      </main>
    </>
  )
}

export default App
