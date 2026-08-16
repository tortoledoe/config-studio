function LogicBlock({ items, logic }) {
  return (
    <div>
      {items.map((item, index) => (
        <div key={index}>
          <div className="info-row">{item}</div>
          {index < items.length - 1 && (
            <div className="connector-row">
              <span className={logic === 'OR' ? 'chip chip-purple' : 'chip chip-blue'}>{logic}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default LogicBlock
