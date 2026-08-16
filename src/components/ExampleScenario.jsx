function ExampleScenario({ title, children }) {
  return (
    <div className="example-block">
      <p className="section-label example-label">
        {title} <span className="chip chip-amber">Illustrative example</span>
      </p>
      {children}
    </div>
  )
}

export default ExampleScenario