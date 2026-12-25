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
const recipient = document.querySelector('#recipient')
window.copyAddress = async (recipient,status) => {
  try {
    await navigator.clipboard.writeText(recipient.textContent)
    status.textContent = '이메일 주소를 복사했습니다.'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(recipient)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    status.textContent = '선택한 이메일 주소를 복사해 주세요.'
  }
}

if (recipient) document.querySelector('#copyEmail').onclick = () => window.copyAddress(recipient,document.querySelector('#copyStatus'))

window.renderInfo = (data) => {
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
  if (!recipient) return
  document.querySelector('#applyNote').textContent = info.notice
  recipient.textContent = info.email
  for (const link of document.querySelectorAll('[data-subject]')) {
    link.href = 'mailto:'+info.email+'?subject='+encodeURIComponent(link.dataset.subject)
  }
}
