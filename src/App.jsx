import { useState, useRef, useEffect } from 'react'

const LIMIT = 2000

const MEALS = [
    { id: 'breakfast', label: 'Завтрак', icon: '☀️' },
    { id: 'lunch',     label: 'Обед',    icon: '🌤' },
    { id: 'dinner',    label: 'Ужин',    icon: '🌙' },
    { id: 'snack',     label: 'Перекус', icon: '🍎' },
]

const THEME_COLORS = { dark: '#0c0c12', light: '#f4f1ea' }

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
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem('calorie-theme') === 'light' ? 'light' : 'dark'
        } catch {
            return 'dark'
        }
    })
    const [input, setInput]     = useState('')
    const [meal, setMeal]       = useState('breakfast')
    const [flash, setFlash]     = useState(false)
    const [shake, setShake]     = useState(false)
    const inputRef = useRef(null)

    useEffect(() => {
        try {
            const today = new Date().toDateString()
            localStorage.setItem('calorie-date',    today)
            localStorage.setItem('calorie-entries', JSON.stringify(entries))
        } catch {}
    }, [entries])

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        const meta = document.querySelector('meta[name="theme-color"]')
        if (meta) meta.setAttribute('content', THEME_COLORS[theme])
        try {
            localStorage.setItem('calorie-theme', theme)
        } catch {}
    }, [theme])

    const eaten     = entries.reduce((s, e) => s + e.kcal, 0)
    const remaining = LIMIT - eaten
    const pct       = Math.min((eaten / LIMIT) * 100, 100)
    const over      = remaining < 0

    const ringColor =
        over            ? 'var(--danger)' :
            remaining < 300 ? 'var(--warn)' :
                remaining < 700 ? 'var(--caution)' :
                    'var(--accent)'

    const isDark = theme === 'dark'

    const handleToggleTheme = () => setTheme(p => (p === 'dark' ? 'light' : 'dark'))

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
                    <div style={s.headerActions}>
                        <button
                            onClick={handleToggleTheme}
                            onKeyDown={e => e.key === 'Enter' && handleToggleTheme()}
                            style={s.iconBtn}
                            aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
                            tabIndex={0}
                        >
                            {isDark ? '☾' : '☀'}
                        </button>
                        {entries.length > 0 && (
                            <button
                                onClick={handleReset}
                                onKeyDown={e => e.key === 'Enter' && handleReset()}
                                style={s.resetBtn}
                                aria-label="Сбросить записи за день"
                                tabIndex={0}
                            >
                                сброс
                            </button>
                        )}
                    </div>
                </div>

                {/* Ring */}
                <div style={{ ...s.ringWrap, animation: flash ? 'pop 0.35s ease' : 'none' }}>
                    <svg width="132" height="132" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="var(--ring-track)" strokeWidth="10" />
                        <circle
                            cx="60" cy="60" r="52"
                            fill="none"
                            stroke={ringColor}
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            transform="rotate(-90 60 60)"
                            style={{
                                transition: 'stroke-dashoffset 0.5s ease, stroke 0.4s ease',
                                filter: 'drop-shadow(0 0 6px var(--accent-glow))',
                            }}
                        />
                    </svg>
                    <div style={s.ringInner}>
            <span style={{ ...s.ringNum, color: over ? 'var(--danger)' : 'var(--text)' }}>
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
                            onKeyDown={e => e.key === 'Enter' && setMeal(m.id)}
                            style={{ ...s.mealBtn, ...(meal === m.id ? s.mealBtnActive : {}) }}
                            aria-label={`Приём пищи: ${m.label}`}
                            aria-pressed={meal === m.id}
                            tabIndex={0}
                        >
                            <span>{m.icon}</span>
                            <span style={{ ...s.mealBtnLabel, ...(meal === m.id ? s.mealBtnLabelActive : {}) }}>{m.label}</span>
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
                        aria-label="Количество калорий"
                    />
                    <span style={s.inputUnit}>ккал</span>
                    <button
                        onClick={handleAdd}
                        onKeyDown={e => e.key === 'Enter' && handleAdd()}
                        style={s.addBtn}
                        aria-label="Добавить запись"
                        tabIndex={0}
                    >
                        добавить
                    </button>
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
                                        <button
                                            onClick={() => handleDelete(e.id)}
                                            onKeyDown={ev => ev.key === 'Enter' && handleDelete(e.id)}
                                            style={s.deleteBtn}
                                            aria-label="Удалить запись"
                                            tabIndex={0}
                                        >
                                            ×
                                        </button>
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
    headerActions: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    },
    dayLabel: {
        fontSize: 16,
        color: 'var(--text)',
        fontFamily: "'DM Serif Display', serif",
        textTransform: 'capitalize',
        lineHeight: 1.3,
    },
    subLabel: {
        fontSize: 11,
        color: 'var(--text-muted)',
        marginTop: 4,
        letterSpacing: '0.06em',
    },
    iconBtn: {
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        color: 'var(--text-secondary)',
        borderRadius: 10,
        width: 34,
        height: 34,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 15,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'var(--shadow-soft)',
        transition: 'border-color 0.2s, color 0.2s, transform 0.1s',
    },
    resetBtn: {
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        color: 'var(--text-muted)',
        borderRadius: 10,
        padding: '7px 12px',
        fontSize: 11,
        letterSpacing: '0.05em',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'var(--shadow-soft)',
        transition: 'border-color 0.2s, color 0.2s, transform 0.1s',
    },
    ringWrap: {
        position: 'relative',
        width: 132,
        height: 132,
        alignSelf: 'center',
        margin: '4px 0',
    },
    ringInner: {
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
    },
    ringNum: {
        fontSize: 28,
        fontWeight: 500,
        lineHeight: 1,
        letterSpacing: '-0.01em',
    },
    ringUnit: {
        fontSize: 10,
        color: 'var(--text-muted)',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
    },
    statsRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 18,
        padding: '16px 0',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: 'var(--shadow-card)',
    },
    stat: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
    },
    statNum: {
        fontSize: 21,
        color: 'var(--text)',
        fontWeight: 500,
    },
    statLabel: {
        fontSize: 10,
        color: 'var(--text-muted)',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
    },
    statDivider: {
        width: 1,
        height: 30,
        background: 'var(--border-strong)',
    },
    mealRow: {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 8,
    },
    mealBtn: {
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: '10px 4px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 5,
        transition: 'border-color 0.2s, background 0.2s, box-shadow 0.2s, transform 0.1s',
        fontSize: 18,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'var(--shadow-soft)',
    },
    mealBtnActive: {
        background: 'var(--accent-soft)',
        borderColor: 'var(--accent)',
        boxShadow: 'var(--shadow-accent)',
    },
    mealBtnLabel: {
        fontSize: 10,
        color: 'var(--text-muted)',
        letterSpacing: '0.04em',
        transition: 'color 0.2s',
    },
    mealBtnLabelActive: {
        color: 'var(--accent)',
    },
    inputRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '12px 16px',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: 'var(--shadow-card)',
    },
    input: {
        flex: 1,
        background: 'none',
        border: 'none',
        outline: 'none',
        color: 'var(--text)',
        fontSize: 24,
        fontFamily: "'DM Mono', monospace",
        fontWeight: 500,
        width: 0,
    },
    inputUnit: {
        fontSize: 12,
        color: 'var(--text-muted)',
        flexShrink: 0,
        letterSpacing: '0.06em',
    },
    addBtn: {
        flexShrink: 0,
        background: 'var(--accent)',
        border: 'none',
        borderRadius: 12,
        color: 'var(--accent-contrast)',
        fontSize: 12,
        fontWeight: 500,
        padding: '10px 16px',
        letterSpacing: '0.04em',
        boxShadow: 'var(--shadow-accent)',
        transition: 'background 0.2s, transform 0.1s',
    },
    log: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
    },
    mealGroup: {
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        overflow: 'hidden',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: 'var(--shadow-card)',
    },
    mealGroupHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '12px 16px',
        borderBottom: '1px solid var(--border)',
    },
    mealGroupIcon: { fontSize: 14 },
    mealGroupName: {
        flex: 1,
        fontSize: 12,
        color: 'var(--text-secondary)',
        letterSpacing: '0.04em',
    },
    mealGroupTotal: {
        fontSize: 13,
        color: 'var(--text)',
        fontWeight: 500,
    },
    entryRow: {
        display: 'flex',
        alignItems: 'center',
        padding: '10px 16px',
        borderBottom: '1px solid var(--border)',
        gap: 10,
    },
    entryTime: {
        fontSize: 11,
        color: 'var(--text-muted)',
        width: 40,
        flexShrink: 0,
    },
    entryKcal: {
        flex: 1,
        fontSize: 14,
        color: 'var(--text-secondary)',
    },
    deleteBtn: {
        background: 'none',
        border: 'none',
        color: 'var(--text-muted)',
        fontSize: 18,
        lineHeight: 1,
        padding: '0 2px',
        flexShrink: 0,
        transition: 'color 0.2s',
    },
    hint: {
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: 12,
        paddingTop: 4,
        letterSpacing: '0.04em',
    },
}
