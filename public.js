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
window.applicationForm = ({email, special, dates, available}) => {
  const form = document.createElement('form')
  form.className = 'intake'
  form.method = 'post'
  form.dataset.email = email
  form.innerHTML = `
    <fieldset>
      <legend>${special ? '특강 신청서' : '신청 유형'}</legend>
      ${special ? '' : `<div class="choices">
        <label><input type="radio" name="유형" value="수업 등록" checked> 수업 등록</label>
        <label><input type="radio" name="유형" value="상담 신청"> 상담 신청</label>
      </div>`}
      <label>${special ? '보호자 이름' : '이름'}<input name="이름" autocomplete="name" maxlength="40" required></label>
      <label>연락처<input name="연락처" type="tel" autocomplete="tel" placeholder="010-0000-0000" maxlength="20" required></label>
      ${special ? '' : `<label>희망 수업<select name="수업" required><option value="">수업을 선택해 주세요</option></select></label>
      <label>희망 요일과 시간 (선택)<input name="희망시간" maxlength="80" placeholder="예) 화요일 저녁 7시"></label>`}
      <label>문의 내용 (선택)<textarea name="문의" rows="3" maxlength="600" placeholder="건강 정보 등 민감한 내용은 적지 말아 주세요."></textarea></label>
      <input hidden name="_honey" autocomplete="off" tabindex="-1">
      <small>신청 내용은 상담과 등록 안내를 위해 FormSubmit을 통해 요가원 이메일로 전송되며, 전송 서비스에 30일간 보관됩니다.</small>
      <label class="agree"><input type="checkbox" required> 개인정보 수집 및 전송에 동의합니다.</label>
      <button class="${special ? 'action' : 'btn'}" type="submit">신청서 제출하기</button>
    </fieldset>
    <p role="status"></p>`
  const status = form.querySelector('[role=status]')
  const fields = form.querySelector('fieldset')
  const phone = form.elements['연락처']
  const name = form.elements['이름']
  name.oninput = () => name.setCustomValidity(name.value.trim() ? '' : '이름을 입력해 주세요.')
  phone.oninput = () => phone.setCustomValidity(
    /^\+?[0-9 ()-]+$/.test(phone.value) && phone.value.replace(/\D/g,'').length >= 8 ? '' : '연락처를 확인해 주세요.')
  form.onsubmit = async event => {
    event.preventDefault()
    if (fields.disabled || form.elements._honey.value) return
    if (available && !available()) {
      status.textContent = '접수가 마감된 특강입니다.'
      return
    }
    const data = Object.fromEntries(new FormData(form))
    if (special) {
      data.보호자 = data.이름
      delete data.이름
      data.특강 = special
      data.수업기간 = dates
    }
    data._subject = special ? '[특강 신청] '+special+' · '+dates : '['+data.유형+'] '+data.수업
    data._subject = data._subject.replace(/[\r\n]/g,' ')
    fields.disabled = true
    status.textContent = '신청서를 보내고 있습니다…'
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(),20000)
    try {
      const response = await fetch('https://formsubmit.co/ajax/'+form.dataset.email,{
        method:'POST', headers:{Accept:'application/json','Content-Type':'application/json'},
        body:JSON.stringify(data), signal:controller.signal
      })
      const result = await response.json()
      if (/activat|confirm your email/i.test(result.message || '')) {
        status.textContent = '요가원의 수신 이메일 인증이 필요합니다. 전화로 문의해 주세요.'
        return
      }
      if (!response.ok || ![true,'true'].includes(result.success)) throw Error()
      form.reset()
      fields.hidden = true
      status.textContent = '신청서를 보냈습니다. 요가원에서 확인 후 연락드릴게요.'
    } catch {
      status.textContent = '전송을 확인하지 못했습니다. 연결을 확인하고 다시 시도하거나 전화로 문의해 주세요.'
    } finally {
      clearTimeout(timer)
      fields.disabled = fields.hidden
    }
  }
  return form
}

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
  const title = ayus.groups.programs.includes(page) ? window.displayLabel(labels,page) : labels[page] || originalTitle
  document.title = title+' | '+info.brand
  if (page==='index') document.querySelector('h1').textContent = info.headline
  if (ayus.groups.programs.includes(page) || ayus.groups.guides.includes(page))
    document.querySelector('h1').textContent = title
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
    const label = window.displayLabel(labels,key)
    for (const el of document.querySelectorAll('a[href="'+key+'.html"]')) {
      if (el.matches('.card')) el.querySelector(':scope > span:last-child').firstChild.textContent = label+' '
      else if (el.closest('.home-links,.guide-list,.directory')) {
        const text = [...el.childNodes].find(n=>n.nodeType===3 && n.textContent.trim())
        if (text) text.textContent=label
      }
    }
  }
  const root = document.querySelector('#application-form')
  if (!root) return
  document.querySelector('#applyNote').textContent = info.notice
  const form = root.querySelector('form') || window.applicationForm({email:info.email})
  if (!form.isConnected) root.replaceChildren(form)
  form.dataset.email = info.email
  const select = form.querySelector('select')
  const courses = ayus.cardKeys.map(key=>window.displayLabel(labels,key))
  courses.push('상담 후 결정')
  courses.forEach((course,i)=>{
    if (!select.options[i+1]) select.add(new Option(course,course))
    else select.options[i+1].textContent = select.options[i+1].value = course
  })
}
