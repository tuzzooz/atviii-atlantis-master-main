import React, { useEffect, useState } from 'react'

const storageKey = 'atlantis_proto_data_v1'

type Telefone = { ddd?: string; numero?: string }
type Documento = { numero: string; tipo?: string; dataExpedicao?: string }
type Endereco = { rua?: string; bairro?: string; cidade?: string; estado?: string; pais?: string; codigoPostal?: string }

export type Cliente = {
  id: string
  nome: string
  nomeSocial?: string
  dataNascimento?: string
  dataCadastro?: string
  telefones?: Telefone[]
  endereco?: Endereco
  documentos?: Documento[]
  dependentes?: string[]
  titularId?: string
  acomodacaoId?: string
  hospedado?: boolean
}

export type Acomodacao = {
  id: string
  nomeAcomadacao: string
  camaSolteiro: number
  camaCasal: number
  suite: number
  climatizacao: boolean
  garagem: number
}

export type Hospedagem = {
  id: string
  clienteId: string
  acomodacaoId: string
  dias: number
}

type AppData = {
  clientes: Cliente[]
  acomodacoes: Acomodacao[]
  hospedagens: Hospedagem[]
}

function useStorage() {
  const [state, setState] = useState<AppData>(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      return raw ? JSON.parse(raw) as AppData : { clientes: [], acomodacoes: [], hospedagens: [] }
    } catch (e) {
      return { clientes: [], acomodacoes: [], hospedagens: [] }
    }
  })

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(state))
  }, [state])

  return [state, setState] as const
}

function List<T extends { id: string }>(props: { items: T[]; onEdit: (it: T) => void; onDelete: (it: T) => void; columns: string[]; renderRow: (it: T) => React.ReactNode[] }){
  const { items, onEdit, onDelete, columns, renderRow } = props
  return (
    <table className="table">
      <thead>
        <tr>{columns.map(c => <th key={c}>{c}</th>)}<th>Ações</th></tr>
      </thead>
      <tbody>
        {items.map(it => (
          <tr key={it.id}>
            {renderRow(it).map((v,i)=> <td key={i}>{v}</td>)}
            <td>
              <button className="px-2 py-1 mr-2 text-sm rounded bg-gray-100 hover:bg-gray-200" onClick={() => onEdit(it)}>Editar</button>
              <button className="px-2 py-1 text-sm rounded bg-red-100 text-red-700 hover:bg-red-200" onClick={() => onDelete(it)}>Excluir</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ClienteForm({ initial = {} as Cliente, onSave, onCancel }: { initial?: Cliente; onSave: (c: Cliente) => void; onCancel: () => void }){
  const [nome, setNome] = useState(initial.nome || '')
  const [telefone, setTelefone] = useState(initial.telefones?.[0]?.numero || '')

  function submit(e: React.FormEvent){
    e.preventDefault()
    const cliente: Cliente = { ...initial, nome, telefones: [{ numero: telefone }], id: initial.id || `c${Date.now()}`, dataCadastro: initial.dataCadastro || new Date().toISOString() }
    onSave(cliente)
  }

  return (
    <form onSubmit={submit} className="form">
      <label>Nome<input value={nome} onChange={e=>setNome(e.target.value)} required/></label>
      <label>Telefone<input value={telefone} onChange={e=>setTelefone(e.target.value)} /></label>
      <div className="form-actions">
        <button type="submit">Salvar</button>
        <button type="button" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}

function AcomodacaoForm({ initial = {} as Acomodacao, onSave, onCancel }: { initial?: Acomodacao; onSave: (a: Acomodacao) => void; onCancel: () => void }){
  const [nome, setNome] = useState(initial.nomeAcomadacao || '')
  const [camaSolteiro, setCamaSolteiro] = useState(initial.camaSolteiro || 0)
  const [camaCasal, setCamaCasal] = useState(initial.camaCasal || 0)
  const [suite, setSuite] = useState(initial.suite || 0)
  const [climatizacao, setClimatizacao] = useState(initial.climatizacao ?? false)
  const [garagem, setGaragem] = useState(initial.garagem || 0)

  function submit(e: React.FormEvent){
    e.preventDefault()
    const acom: Acomodacao = { id: initial.id || `a${Date.now()}`, nomeAcomadacao: nome, camaSolteiro, camaCasal, suite, climatizacao, garagem }
    onSave(acom)
  }

  return (
    <form onSubmit={submit} className="form">
      <label>Nome<input value={nome} onChange={e=>setNome(e.target.value)} required/></label>
      <label>Cama solteiro<input type="number" value={camaSolteiro} onChange={e=>setCamaSolteiro(Number(e.target.value))} /></label>
      <label>Cama casal<input type="number" value={camaCasal} onChange={e=>setCamaCasal(Number(e.target.value))} /></label>
      <label>Suítes<input type="number" value={suite} onChange={e=>setSuite(Number(e.target.value))} /></label>
      <label>Climatização<input type="checkbox" checked={climatizacao} onChange={e=>setClimatizacao(e.target.checked)} /></label>
      <label>Garagem<input type="number" value={garagem} onChange={e=>setGaragem(Number(e.target.value))} /></label>
      <div className="form-actions">
        <button type="submit">Salvar</button>
        <button type="button" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}

function HospedagemForm({ initial = {} as Hospedagem, clientes, acomodacoes, onSave, onCancel }: { initial?: Hospedagem; clientes: Cliente[]; acomodacoes: Acomodacao[]; onSave: (h: Hospedagem) => void; onCancel: () => void }){
  const [clienteId, setClienteId] = useState(initial.clienteId || (clientes[0]?.id ?? ''))
  const [acomodacaoId, setAcomodacaoId] = useState(initial.acomodacaoId || (acomodacoes[0]?.id ?? ''))
  const [dias, setDias] = useState(initial.dias || 1)

  function submit(e: React.FormEvent){
    e.preventDefault()
    onSave({ id: initial.id || `h${Date.now()}`, clienteId, acomodacaoId, dias })
  }

  return (
    <form onSubmit={submit} className="form">
      <label>Cliente
        <select value={clienteId} onChange={e=>setClienteId(e.target.value)}>
          {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </label>
      <label>Acomodação
        <select value={acomodacaoId} onChange={e=>setAcomodacaoId(e.target.value)}>
          {acomodacoes.map(a => <option key={a.id} value={a.id}>{a.nomeAcomadacao}</option>)}
        </select>
      </label>
      <label>Dias<input type="number" min={1} value={dias} onChange={e=>setDias(Number(e.target.value))}/></label>
      <div className="form-actions">
        <button type="submit">Registrar</button>
        <button type="button" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}

export default function App(){
  const [data, setData] = useStorage()
  const [route, setRoute] = useState<'clientes'|'acomodacoes'|'hospedagens'>('clientes')
  const [editing, setEditing] = useState<{ type: 'cliente'|'acomodacao'|'hospedagem'; item: any } | null>(null)

  useEffect(()=>{
    function onHash(){ const r = location.hash.replace('#','') as any; setRoute(r==='acomodacoes' || r==='hospedagens' ? r : 'clientes') }
    onHash()
    window.addEventListener('hashchange', onHash)
    return ()=> window.removeEventListener('hashchange', onHash)
  },[])

  useEffect(()=>{
    if(data.clientes.length===0 && data.acomodacoes.length===0){
      const seed: AppData = {
        clientes: [ {id:'c1', nome:'João Silva', dataCadastro: new Date().toISOString(), hospedado:false} ],
        acomodacoes: [ {id:'a1', nomeAcomadacao:'Quarto Casal', camaSolteiro:0, camaCasal:1, suite:0, climatizacao:false, garagem:0} ],
        hospedagens: []
      }
      setData(seed)
    }
  },[])

  function addOrUpdateList<T extends { id: string }>(key: keyof AppData, item: T){
    setData(prev=>{
      const arr = prev[key] as T[]
      const exists = arr.some(x=>x.id===item.id)
      const next = exists ? arr.map(x=> x.id===item.id ? item : x) : [...arr, item]
      return { ...prev, [key]: next } as AppData
    })
    setEditing(null)
  }

  function removeFromList<T extends { id: string }>(key: keyof AppData, item: T){
    setData(prev=>({ ...prev, [key]: (prev[key] as T[]).filter(x=>x.id!==item.id) } as AppData))
  }

  type CardProps = { title: string; actions?: React.ReactNode; children?: React.ReactNode }
  const Card: React.FC<CardProps> = ({title, actions, children})=> (
    <section className="bg-white rounded-lg shadow-sm mb-4 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="text-lg font-medium">{title}</h2>
        <div className="flex items-center gap-2">{actions}</div>
      </div>
      <div className="p-4">{children}</div>
    </section>
  )

  const Toolbar: React.FC = ()=> (
    <div className="flex items-center justify-between gap-4 mb-6">
      <h1 className="text-2xl font-semibold">Atlantis</h1>
      <nav className="flex items-center gap-2">
        <a className={`px-3 py-2 rounded-md text-sm ${route==='clientes' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:bg-gray-100'}`} href="#clientes">Clientes</a>
        <a className={`px-3 py-2 rounded-md text-sm ${route==='acomodacoes' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:bg-gray-100'}`} href="#acomodacoes">Acomodações</a>
        <a className={`px-3 py-2 rounded-md text-sm ${route==='hospedagens' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:bg-gray-100'}`} href="#hospedagens">Hospedagens</a>
      </nav>
    </div>
  )

  return (
    <div className="container">
      <Toolbar />

      <main>
        {route==='clientes' && (
          <Card title="Clientes" actions={<button className="px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700" onClick={()=>setEditing({type:'cliente', item:{}})}>Novo cliente</button>}>
            <List items={data.clientes} onEdit={(it)=>setEditing({type:'cliente', item:it})} onDelete={(it)=>removeFromList('clientes', it)} columns={["Nome","Telefone"]} renderRow={(it)=>[it.nome, it.telefones?.[0]?.numero||'']} />
          </Card>
        )}

        {route==='acomodacoes' && (
          <Card title="Acomodações" actions={<button className="px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700" onClick={()=>setEditing({type:'acomodacao', item:{}})}>Nova acomodação</button>}>
            <List items={data.acomodacoes} onEdit={(it)=>setEditing({type:'acomodacao', item:it})} onDelete={(it)=>removeFromList('acomodacoes', it)} columns={["Nome","Capacidade"]} renderRow={(it)=>[it.nomeAcomadacao, String(it.camaCasal + it.camaSolteiro)]} />
          </Card>
        )}

        {route==='hospedagens' && (
          <Card title="Hospedagens" actions={<button className="px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700" onClick={()=>setEditing({type:'hospedagem', item:{}})}>Registrar</button>}>
            <List items={data.hospedagens} onEdit={(it)=>setEditing({type:'hospedagem', item: it})} onDelete={(it)=>removeFromList('hospedagens', it)} columns={["Cliente","Acomodação","Dias"]} renderRow={(h)=>[data.clientes.find(c=>c.id===h.clienteId)?.nome||'', data.acomodacoes.find(a=>a.id===h.acomodacaoId)?.nomeAcomadacao||'', String(h.dias)]} />
          </Card>
        )}
      </main>

      {editing && (
        <div className="modal">
          <div className="modal-body">
            <div className="modal-header">
              <h3>{editing.item?.id? (editing.type==='cliente'? 'Editar cliente': editing.type==='acomodacao'? 'Editar acomodação':'Editar hospedagem') : (editing.type==='cliente'? 'Novo cliente': editing.type==='acomodacao'? 'Nova acomodação':'Registrar hospedagem')}</h3>
              <button className="btn" onClick={()=>setEditing(null)}>×</button>
            </div>
            <div className="modal-content">
              {editing.type==='cliente' && <ClienteForm initial={editing.item} onSave={(it)=>addOrUpdateList('clientes', it)} onCancel={()=>setEditing(null)} />}
              {editing.type==='acomodacao' && <AcomodacaoForm initial={editing.item} onSave={(it)=>addOrUpdateList('acomodacoes', it)} onCancel={()=>setEditing(null)} />}
              {editing.type==='hospedagem' && <HospedagemForm initial={editing.item} clientes={data.clientes} acomodacoes={data.acomodacoes} onSave={(it)=>addOrUpdateList('hospedagens', it)} onCancel={()=>setEditing(null)} />}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
