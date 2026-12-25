window.renderSocial = (social = {}) => {
  const networks = {
    instagram: ['인스타그램','https://www.instagram.com/'],
    blog: ['네이버 블로그','https://blog.naver.com/']
  }
  for (const [key,[label,base]] of Object.entries(networks)) {
    const old = document.querySelector('[data-network="'+key+'"]')
    const id = social[key]
    const active = id && /^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,63}$/.test(id)
    const el = document.createElement(active ? 'a' : 'span')
    el.dataset.network = key
    el.append(old.querySelector('svg'))
    if (active) {
      el.href = base + id
      el.target = '_blank'
      el.rel = 'noopener noreferrer'
      el.setAttribute('aria-label',label+' 새 창으로 열기')
    } else el.hidden = true
    old.replaceWith(el)
  }
}

const originalTitle = document.title.split(' | ')[0]
let destination = null
let sending = false
let submitted = false
const requestForm = document.querySelector('#request')

window.renderInfo = (data,db) => {
  const {info,labels} = data
  const page = document.body.dataset.page
  const address = info.street+', '+info.name
  document.querySelectorAll('.logo').forEach(el => {
    const parts = info.brand.split(' & ')
    el.textContent = parts.shift()
    if (parts.length) {
      const line = document.createElement('span')
      line.textContent = ' & '+parts.join(' & ')
      el.append(line)
    }
  })
  const menuTitle = document.querySelector('.directory div:last-child h2')
  if (menuTitle) menuTitle.textContent = info.brand
  document.title = (labels[page] || originalTitle)+' | '+info.brand
  if (page==='index') document.querySelector('h1').textContent = info.headline
  if (ayus.groups.programs.includes(page) || ayus.groups.guides.includes(page))
    document.querySelector('h1').textContent = labels[page] || originalTitle
  document.querySelectorAll('[data-address]').forEach(el => el.textContent = address)
  document.querySelectorAll('a[href^="tel:"]').forEach(el => {
    el.textContent = '전화 상담　'+info.phone
    el.href = 'tel:'+info.phone.replace(/[^+0-9]/g,'')
  })
  const hours = document.querySelector('#hours')
  if (hours) {
    hours.textContent = info.hours ? '운영시간　'+info.hours : ''
    hours.hidden = !info.hours
    document.querySelector('.split a.more').href = 'https://map.naver.com/p/search/'+
      encodeURIComponent(info.mapSearch || info.street.replace(/\s+\d+층.*$/,''))
  }
  for (const key of [...ayus.groups.programs,...ayus.groups.guides]) {
    const label = labels[key] || ayus.descriptions[key][0]
    for (const el of document.querySelectorAll('a[href="'+key+'.html"]')) {
      if (el.matches('.card')) el.querySelector(':scope > span:last-child').firstChild.textContent = label+' '
      else if (el.closest('.home-links,.guide-list,.directory')) {
        const text = [...el.childNodes].find(n=>n.nodeType===3 && n.textContent.trim())
        if (text) text.textContent=label
      }
    }
  }
  if (!requestForm) return
  document.querySelector('#applyNote').textContent = info.notice
  const fields = requestForm.querySelector('fieldset')
  const options = fields.querySelector('select').options
  ayus.groups.programs.forEach((key,i)=>{ options[i+1].textContent = labels[key] || ayus.descriptions[key][0] })
  fields.querySelectorAll('[type=radio]').forEach((input,i)=>{
    const hidden = info.kind!=='both' && info.kind!==['register','consult'][i]
    input.disabled = hidden
    input.closest('label').hidden = hidden
    if (info.kind!=='both') input.checked = !hidden
  })
  const valid = info.intake==='inbox' ? !!db :
    info.intake==='email' && /^[a-zA-Z0-9_-]+$/.test(info.formId)
  destination = valid ? {info,db} : null
  document.querySelector('#pending').hidden = !!destination
  fields.disabled = !destination || sending || submitted
}

if (requestForm) requestForm.onsubmit = async event => {
  event.preventDefault()
  if (!destination || sending || submitted) return
  const {info,db} = destination
  const fields = requestForm.querySelector('fieldset')
  const result = requestForm.querySelector('[role=status]')
  const body = new FormData(requestForm)
  if (!body.get('이름').trim()) {
    result.textContent = '이름을 입력해 주세요.'
    return
  }
  sending = fields.disabled = true
  result.textContent = '보내는 중입니다.'
  try {
    if (info.intake==='email') {
      const res = await fetch('https://formspree.io/f/'+info.formId,{
        method:'POST',headers:{Accept:'application/json'},body
      })
      if (!res.ok) throw Error()
    } else {
      const {error} = await db.from('ayus_requests').insert({
        kind:body.get('신청 유형'),name:body.get('이름').trim(),phone:body.get('연락처'),
        course:body.get('관심 수업'),message:body.get('문의')
      })
      if (error) throw error
    }
    submitted = true
    requestForm.reset()
    result.textContent = info.confirmation
  } catch {
    fields.disabled = !destination
    result.textContent = '접수를 확인할 수 없습니다. 잠시 후 다시 시도하거나 전화로 문의해 주세요.'
  } finally { sending = false }
}
