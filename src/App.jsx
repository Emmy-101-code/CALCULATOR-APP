import React, { useEffect, useRef, useState } from 'react'
import { FiSun, FiMoon, FiTrash2, FiRotateCcw } from 'react-icons/fi'

const NUM_BUTTONS = [
  ['7','8','9','DEL','AC'],
  ['4','5','6','*','/'],
  ['1','2','3','+','-'],
  ['0','.','(',')','='],
]

const SCI_KEYS = ['sin','cos','tan','log','ln','√','^']

function sanitizeExpression(expr){
  return expr.replace(/[^0-9+\-*/().^ %a-zA-Z,_]/g, '')
}

function replaceFriendlyToMath(expr, deg=false){
  let s = expr
    .replace(/×/g,'*')
    .replace(/÷/g,'/')
    .replace(/√\(/g,'Math.sqrt(')
    .replace(/\bpi\b/gi, 'Math.PI')
    .replace(/\be\b/gi, 'Math.E')
    .replace(/\^/g, '**')
    .replace(/\blog\(/gi, 'Math.log10(')
    .replace(/\bln\(/gi, 'Math.log(')

  if(deg){
    s = s.replace(/\b(sin|cos|tan)\(/gi, (m, fn) => `Math.${fn}(Math.PI/180*`)
  } else {
    s = s.replace(/\b(sin|cos|tan)\(/gi, (m, fn) => `Math.${fn}(`)
  }

  s = s.replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)')
  return s
}

function safeEvaluate(expr, deg=false){
  try{
    const allowed = sanitizeExpression(expr)
    const mapped = replaceFriendlyToMath(allowed, deg)
    // eslint-disable-next-line no-new-func
    const fn = new Function('return ('+mapped+')')
    const result = fn()
    if(typeof result === 'number' && !Number.isFinite(result)) return 'Error'
    return result
  }catch(e){
    return 'Error'
  }
}

export default function App(){
  const [display, setDisplay] = useState('')
  const [history, setHistory] = useState([])
  const [degMode, setDegMode] = useState(true)
  const [theme, setTheme] = useState('vivid')
  const inputRef = useRef(null)

  useEffect(()=>{
    const handler = (e) =>{
      if(document.activeElement !== inputRef.current) inputRef.current.focus()
      if(e.key === 'Enter') handleEqual()
      if(e.key === 'Backspace') handleDelete()
      // allow typing numbers/operators directly
      if(/^[0-9+\-*/().]$/.test(e.key)){
        setDisplay(prev => prev + e.key)
      }
    }
    window.addEventListener('keydown', handler)
    return ()=> window.removeEventListener('keydown', handler)
  },[display])

  useEffect(()=>{
    document.documentElement.style.setProperty('--theme', theme)
  },[theme])

  function append(char){
    setDisplay(prev => prev + char)
  }
  function handleClear(){ setDisplay('') }
  function handleAllClear(){ setDisplay(''); setHistory([]) }
  function handleDelete(){ setDisplay(prev => prev.slice(0,-1)) }
  function handleEqual(){
    if(!display) return
    const result = safeEvaluate(display, degMode)
    setHistory(h => [{expr: display, result: String(result)}, ...h].slice(0,20))
    setDisplay(String(result))
  }

  function handleSci(key){
    if(key === '√') append('√(')
    else if(key === '^') append('^')
    else append(key + '(')
  }

  function handleBtn(btn){
    if(btn === 'DEL') handleDelete()
    else if(btn === 'AC') handleAllClear()
    else if(btn === '=') handleEqual()
    else append(btn)
  }

  const themeStyles = {
    vivid: {
      bg: 'bg-gradient-to-br from-indigo-500 to-pink-500',
      card: 'bg-white/80',
      text: 'text-gray-900'
    },
    pastel: {
      bg: 'bg-gradient-to-br from-rose-50 via-amber-50 to-lime-50',
      card: 'bg-white/90',
      text: 'text-gray-800'
    },
    dark: {
      bg: 'bg-gradient-to-br from-neutral-900 to-neutral-700',
      card: 'bg-neutral-900/80',
      text: 'text-white'
    }
  }

  const ts = themeStyles[theme]

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 ${ts.bg}`}>
      <div className={`w-full max-w-2xl rounded-2xl shadow-2xl p-6 ${ts.card}`} style={{backdropFilter:'blur(6px)'}}>
        <header className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">CALCULATOR APP</h1>
            {/* <p className="text-xs opacity-80">Professional • Scientific • Beautiful</p> */}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={()=>setTheme(t=> t==='vivid' ? 'pastel' : t==='pastel' ? 'dark' : 'vivid')} className="p-2 rounded-full hover:scale-105 transition-transform" aria-label="toggle theme">
              {theme === 'dark' ? <FiSun size={18}/> : <FiMoon size={18}/> }
            </button>
            <button onClick={()=>{ setDegMode(d=>!d) }} className={`px-3 py-1 rounded-full text-sm font-semibold ${ts.text} bg-white/10`} aria-label="toggle degrees">{degMode ? 'DEG' : 'RAD'}</button>
          </div>
        </header>

        <main>
          <div className="rounded-xl p-4 mb-4" style={{background:'linear-gradient(135deg, #667eea, #764ba2)))'}}>
            <input
              ref={inputRef}
              value={display}
              onChange={e => setDisplay(e.target.value)}
              className="w-full text-right text-4xl font-medium outline-none bg-transparent"
              placeholder="0"
              aria-label="calculator display"
            />
            <div className="flex gap-2 mt-2 items-center justify-between">
              <div className="flex items-center gap-2">
                {/* <button onClick={()=>{ setDisplay(prev => prev + ' (' ) }} className="text-sm px-2 py-1 rounded-md" aria-label="open paren">(</button> */}
                {/* <button onClick={()=>{ setDisplay(prev => prev + ')' ) }} className="text-sm px-2 py-1 rounded-md">)</button> */}
                {/* <button onClick={()=>{ setDisplay(prev => prev + ' * ' ) }} className="text-sm px-2 py-1 rounded-md">×</button> */}
                {/* <button onClick={()=>{ setDisplay(prev => prev + ' / ' ) }} className="text-sm px-2 py-1 rounded-md">÷</button> */}
              </div>
              <div className="text-xs opacity-80">History: {history.length}</div>
            </div>
          </div>

          <section className="grid grid-cols-7 gap-3 mb-4">
            {SCI_KEYS.map(k => (
              <button key={k} onClick={()=>handleSci(k)} className="py-2 rounded-lg shadow-sm font-medium">{k}</button>
            ))}
          </section>

          <section className="grid grid-cols-5 gap-3">
            {NUM_BUTTONS.flat().map((b, i) => (
              <button
                key={i}
                onClick={()=>handleBtn(b)}
                className={`py-3 rounded-lg text-lg font-semibold shadow ${b === 'AC' ? 'bg-red-500 text-white' : ''} ${b === '=' ? 'col-span-1 bg-indigo-600 text-white' : ''}`}
              >{b}</button>
            ))}
          </section>

          <div className="flex gap-2 mt-4">
            <button onClick={()=>{ handleClear() }} className="flex-1 py-2 rounded-lg font-medium flex items-center justify-center gap-2 border border-transparent hover:opacity-90"><FiRotateCcw/>Clear</button>
            <button onClick={()=>{ setDisplay(''); setHistory([]) }} className="py-2 px-4 rounded-lg bg-red-500 text-white font-medium flex items-center gap-2"><FiTrash2/>Reset</button>
          </div>

        </main>

        <footer className="mt-4">
          {/* <h3 className="text-sm font-semibold mb-2">Recent calculations</h3> */}
          <div className="max-h-44 overflow-y-auto divide-y divide-dashed">
            {history.length === 0 && <div className="text-xs opacity-70">© 2025 Okunola Emmanuel Oladeji. All rights reserved.</div>}
            {history.map((h, idx) => (
              <div key={idx} className="py-2 flex items-center justify-between">
                <div className="text-sm opacity-80">{h.expr}</div>
                <div className="font-mono">{h.result}</div>
              </div>
            ))}
          </div>
        </footer>

      </div>
    </div>
  )
}
