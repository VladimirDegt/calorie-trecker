import { useState, useRef, useEffect } from 'react'

const LIMIT = 2000

const MEALS = [
    { id: 'breakfast', label: 'Завтрак', icon: '☀️' },
    { id: 'lunch',     label: 'Обед',    icon: '🌤' },
    { id: 'dinner',    label: 'Ужин',    icon: '🌙' },
    { id: 'snack',     label: 'Перекус', icon: '🍎' },
]

export default function App() {
    const [entries, setEntries] = useState(() => {
        try {
            const today        = new Date().toDateString()
            const savedDate    = localStorage.getItem('calorie-date')
            const savedEntries = localStorage.getItem('calorie-entries')
            if (savedDate === today && savedEntries) {
                return JSON.parse(savedEntries)
            }
        } catch {}
        return []
    })
    const [input, setInput]     = useState('')
    const [meal, setMeal]       = useState('breakfast')
    const [flash, setFlash]     = useState(false)
    const [shake, setShake]     = useState(false)
    const inputRef = useRef(null)

    // Persist entries + date whenever entries change
    useEffect(() => {
        try {
            const today = new Date().toDateString()
            localStorage.setItem('calorie-date',    today)
            localStorage.setItem('calorie-entries', JSON.stringify(entries))
        } catch {}
    }, [entries])

    const eaten     = entries.reduce((s, e) => s + e.kcal, 0)
    const remaining = LIMIT - eaten
    const pct       = Math.min((eaten / LIMIT) * 100, 100)
    const over      = remaining < 0

    const ringColor =
        over            ? '#ff3b55' :
            remaining < 300 ? '#ff9500' :
                remaining < 700 ? '#ffe066' :
                    '#34d37a'

    const handleAdd = () => {
        const val = parseInt(input, 10)
        if (isNaN(val) || val <= 0) {
            setShake(true)
            setTimeout(() => setShake(false), 400)
            return
        }
        const entry = {
            id:   Date.now(),
            kcal: val,
            meal,
            time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        }
        setEntries(p => [...p, entry])
        setInput('')
        setFlash(true)
        setTimeout(() => setFlash(false), 350)
        inputRef.current?.focus()
    }

    const handleDelete = id => setEntries(p => p.filter(e => e.id !== id))
    const handleReset  = () => setEntries([])

    const circumference = 2 * Math.PI * 52
    const dashOffset    = circumference - (pct / 100) * circumference

    const byMeal = MEALS
        .map(m => ({
            ...m,
            items: entries.filter(e => e.meal === m.id),
            total: entries.filter(e => e.meal === m.id).reduce((s, e) => s + e.kcal, 0),
        }))
        .filter(m => m.items.length > 0)

    return (
        <div style={s.root}>
            <div style={s.card}>

                {/* Header */}
                <div style={s.topRow}>
                    <div>
                        <p style={s.dayLabel}>
                            {new Date().toLocaleDateString('ru-RU', {
                                weekday: 'long', day: 'numeric', month: 'long',
                            })}
                        </p>
                        <p style={s.subLabel}>дневная норма · 2 000 ккал</p>
                    </div>
                    {entries.length > 0 && (
                        <button onClick={handleReset} style={s.resetBtn}>сброс</button>
                    )}
                </div>

                {/* Ring */}
                <div style={{ ...s.ringWrap, animation: flash ? 'pop 0.35s ease' : 'none' }}>
                    <svg width="120" height="120" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="#1e1e26" strokeWidth="10" />
                        <circle
                            cx="60" cy="60" r="52"
                            fill="none"
                            stroke={ringColor}
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            transform="rotate(-90 60 60)"
                            style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.4s ease' }}
                        />
                    </svg>
                    <div style={s.ringInner}>
            <span style={{ ...s.ringNum, color: over ? '#ff3b55' : '#f0f0f0' }}>
              {Math.abs(remaining).toLocaleString('ru-RU')}
            </span>
                        <span style={s.ringUnit}>{over ? 'перебор' : 'осталось'}</span>
                    </div>
                </div>

                {/* Stats */}
                <div style={s.statsRow}>
                    <div style={s.stat}>
                        <span style={s.statNum}>{eaten.toLocaleString('ru-RU')}</span>
                        <span style={s.statLabel}>съедено</span>
                    </div>
                    <div style={s.statDivider} />
                    <div style={s.stat}>
                        <span style={s.statNum}>{LIMIT.toLocaleString('ru-RU')}</span>
                        <span style={s.statLabel}>норма</span>
                    </div>
                </div>

                {/* Meal selector */}
                <div style={s.mealRow}>
                    {MEALS.map(m => (
                        <button
                            key={m.id}
                            onClick={() => setMeal(m.id)}
                            style={{ ...s.mealBtn, ...(meal === m.id ? s.mealBtnActive : {}) }}
                        >
                            <span>{m.icon}</span>
                            <span style={s.mealBtnLabel}>{m.label}</span>
                        </button>
                    ))}
                </div>

                {/* Input */}
                <div style={{ ...s.inputRow, ...(shake ? { animation: 'shake 0.4s ease' } : {}) }}>
                    <input
                        ref={inputRef}
                        type="number"
                        inputMode="numeric"
                        placeholder="0"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAdd()}
                        style={s.input}
                    />
                    <span style={s.inputUnit}>ккал</span>
                    <button onClick={handleAdd} style={s.addBtn}>добавить</button>
                </div>

                {/* Log */}
                {byMeal.length > 0 && (
                    <div style={s.log}>
                        {byMeal.map(m => (
                            <div key={m.id} style={s.mealGroup}>
                                <div style={s.mealGroupHeader}>
                                    <span style={s.mealGroupIcon}>{m.icon}</span>
                                    <span style={s.mealGroupName}>{m.label}</span>
                                    <span style={s.mealGroupTotal}>{m.total.toLocaleString('ru-RU')} ккал</span>
                                </div>
                                {m.items.map(e => (
                                    <div key={e.id} className="entry-row" style={s.entryRow}>
                                        <span style={s.entryTime}>{e.time}</span>
                                        <span style={s.entryKcal}>{e.kcal.toLocaleString('ru-RU')}</span>
                                        <button onClick={() => handleDelete(e.id)} style={s.deleteBtn}>×</button>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                )}

                {entries.length === 0 && (
                    <p style={s.hint}>выбери приём пищи и введи калории</p>
                )}

            </div>
        </div>
    )
}

const s = {
    root: {
        minHeight: '100svh',
        background: '#111118',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: 'env(safe-area-inset-top, 24px) 16px env(safe-area-inset-bottom, 48px)',
        paddingTop: 'max(env(safe-area-inset-top), 24px)',
        paddingBottom: 'max(env(safe-area-inset-bottom), 48px)',
    },
    card: {
        width: '100%',
        maxWidth: 400,
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
    },
    topRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    dayLabel: {
        fontSize: 15,
        color: '#e0e0e0',
        fontFamily: "'DM Serif Display', serif",
        textTransform: 'capitalize',
        lineHeight: 1.3,
    },
    subLabel: {
        fontSize: 11,
        color: '#444',
        marginTop: 3,
        letterSpacing: '0.05em',
    },
    resetBtn: {
        background: 'none',
        border: '1px solid #2a2a35',
        color: '#555',
        borderRadius: 8,
        padding: '5px 10px',
        fontSize: 11,
        letterSpacing: '0.05em',
    },
    ringWrap: {
        position: 'relative',
        width: 120,
        height: 120,
        alignSelf: 'center',
    },
    ringInner: {
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
    },
    ringNum: {
        fontSize: 26,
        fontWeight: 500,
        lineHeight: 1,
    },
    ringUnit: {
        fontSize: 10,
        color: '#555',
        letterSpacing: '0.08em',
    },
    statsRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        background: '#17171f',
        borderRadius: 16,
        padding: '14px 0',
    },
    stat: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
    },
    statNum: {
        fontSize: 20,
        color: '#e0e0e0',
        fontWeight: 500,
    },
    statLabel: {
        fontSize: 10,
        color: '#444',
        letterSpacing: '0.08em',
    },
    statDivider: {
        width: 1,
        height: 28,
        background: '#2a2a35',
    },
    mealRow: {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 6,
    },
    mealBtn: {
        background: '#17171f',
        border: '1px solid #22222c',
        borderRadius: 12,
        padding: '8px 4px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        transition: 'border-color 0.15s, background 0.15s',
        fontSize: 18,
    },
    mealBtnActive: {
        background: '#1e1e2e',
        borderColor: '#34d37a',
    },
    mealBtnLabel: {
        fontSize: 10,
        color: '#666',
        letterSpacing: '0.04em',
    },
    inputRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: '#17171f',
        border: '1px solid #22222c',
        borderRadius: 14,
        padding: '10px 14px',
    },
    input: {
        flex: 1,
        background: 'none',
        border: 'none',
        outline: 'none',
        color: '#f0f0f0',
        fontSize: 24,
        fontFamily: "'DM Mono', monospace",
        fontWeight: 500,
        width: 0,
    },
    inputUnit: {
        fontSize: 12,
        color: '#444',
        flexShrink: 0,
        letterSpacing: '0.05em',
    },
    addBtn: {
        flexShrink: 0,
        background: '#34d37a',
        border: 'none',
        borderRadius: 10,
        color: '#111118',
        fontSize: 12,
        fontWeight: 500,
        padding: '8px 14px',
        letterSpacing: '0.04em',
        transition: 'opacity 0.15s',
    },
    log: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
    },
    mealGroup: {
        background: '#17171f',
        borderRadius: 14,
        overflow: 'hidden',
    },
    mealGroupHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 14px',
        borderBottom: '1px solid #1e1e28',
    },
    mealGroupIcon: { fontSize: 14 },
    mealGroupName: {
        flex: 1,
        fontSize: 12,
        color: '#888',
        letterSpacing: '0.04em',
    },
    mealGroupTotal: {
        fontSize: 13,
        color: '#bbb',
        fontWeight: 500,
    },
    entryRow: {
        display: 'flex',
        alignItems: 'center',
        padding: '9px 14px',
        borderBottom: '1px solid #1a1a22',
        gap: 10,
    },
    entryTime: {
        fontSize: 11,
        color: '#444',
        width: 38,
        flexShrink: 0,
    },
    entryKcal: {
        flex: 1,
        fontSize: 14,
        color: '#ccc',
    },
    deleteBtn: {
        background: 'none',
        border: 'none',
        color: '#333',
        fontSize: 18,
        lineHeight: 1,
        padding: '0 2px',
        flexShrink: 0,
    },
    hint: {
        textAlign: 'center',
        color: '#333',
        fontSize: 12,
        paddingTop: 4,
        letterSpacing: '0.04em',
    },
}