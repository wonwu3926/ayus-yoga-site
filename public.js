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
function emphasizeAttendance(el){
  const sentence='지각이나 중도 퇴실이 잦으면 수강이 제한될 수 있습니다.'
  const text=el.textContent
  const start=text.indexOf(sentence)
  if(start<0)return
  const emphasis=document.createElement('u')
  emphasis.className='attendance'
  emphasis.textContent=sentence
  el.replaceChildren(text.slice(0,start),emphasis,text.slice(start+sentence.length))
}

window.renderPolicy=(topic,text,phone,page)=>{
  const sms=topic.querySelector('.guide-sms')
  sms.href='sms:'+phone.replace(/[^+0-9]/g,'')
  sms.textContent='문자 상담　'+phone
  const root=topic.querySelector('.policy')
  if(root.sourceText===text)return
  root.sourceText=text
  root.replaceChildren()
  const paths=[
    'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
    'M3 21h18M6 21V3h12v18M14 12h1',
    'M5 5h14a3 3 0 0 1 0 6H5a3 3 0 1 1 3-3M2 8v9a3 3 0 0 0 3 3h14v-9M5 11v9',
    'M3 8l3-5h12l3 5v13H3zM3 8h18M10 13a2 2 0 1 1 3 1.7L12 16m0 2v.1'
  ]
  function add(parent,tag,value=''){
    const el=document.createElement(tag)
    el.textContent=value
    parent.append(el)
    return el
  }
  function icon(parent,index){
    parent.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[index]+'"/></svg>'
  }
  for(const block of text.trim().split(/\n\s*\n/)){
    const lines=block.split('\n').map(s=>s.trim()).filter(Boolean)
    if(!lines.length)continue
    const box=add(root,'div')
    const pairs=lines.every(line=>line.includes('|'))
    if(pairs && page==='rules'){
      box.className='policySummary'
      lines.forEach((line,i)=>{
        const [title,...value]=line.split('|')
        const item=add(box,'div')
        icon(item,i%3)
        add(item,'strong',title.trim())
        add(item,'span',value.join('|').trim())
      })
      continue
    }
    const heading=lines.length>1 && !pairs?lines.shift():''
    const table=lines.every(line=>line.includes('|'))
    box.className='policyRow'+(table || !heading?' wide':'')
    if(heading){
      const h=add(box,'h2')
      if(page==='studio')icon(h,/매트/.test(heading)?4:/분실물/.test(heading)?5:/입실|시설/.test(heading)?3:2)
      h.append(heading)
    }
    if(table){
      const body=add(add(box,'table'),'tbody')
      for(const line of lines){
        const [label,...value]=line.split('|')
        const row=add(body,'tr')
        add(row,'th',label.trim()).scope='row'
        add(row,'td',value.join('|').trim())
      }
    }else{
      const list=add(box,'ul')
      for(const line of lines){
        const li=add(list,'li')
        if(line.includes('지각') && line.includes('입장'))add(li,'mark',line)
        else if(page==='prenatal'||page==='kids')li.textContent=line
        else for(const part of line.split(/(\d+개월|\d+주|\d+시간 전|\d+분 전)/))
          if(/^\d+(개월|주|시간 전|분 전)$/.test(part))add(li,'strong',part)
          else li.append(part)
        if(page==='rules')emphasizeAttendance(li)
      }
    }
  }
}

let currentRules = ''
window.applicationForm = ({email, special, dates, available}) => {
  const form = document.createElement('form')
  form.className = 'intake'
  form.method = 'post'
  form.dataset.email = email
  form.innerHTML = `
    <fieldset>
      <legend>${special ? '특강 신청서' : '수강생 정보'}</legend>
      <label>${special ? '보호자 이름' : '이름'}<input name="이름" autocomplete="name" maxlength="40" required></label>
      <label>연락처<input name="연락처" type="tel" autocomplete="tel" placeholder="010-0000-0000" maxlength="20" required></label>
      <div class="student">
        <label>${special?'수강생 ':''}성별<select name="성별" required><option value="" selected hidden disabled></option><option>남자</option><option>여자</option></select></label>
        <label>${special?'수강생 ':''}나이<input type="number" name="나이" inputmode="numeric" min="1" max="120" required placeholder="만 나이"></label>
      </div>
      ${special ? '' : `<label>희망 수업<select name="수업" required><option value="" selected hidden disabled></option></select></label>
      <label>희망 요일과 시간 (선택)<input name="희망시간" maxlength="80" placeholder="예) 화요일 저녁 7시"></label>`}
      <label>희망하는 등록 수강권 (선택)<input name="수강권" maxlength="50" placeholder="예) 주 2회 1개월권"></label>
      <label>운동 경험 여부와 내용<textarea name="운동경험" rows="2" maxlength="150" required placeholder="예) 필라테스 6개월 / 운동 경험 없음"></textarea></label>
      <div class="healthInfo">
        <div id="healthGuide" class="wording"></div>
        <label>질병이나 주의할 점<textarea name="건강정보" rows="2" maxlength="150" required aria-describedby="healthGuide" placeholder="해당 사항이 없으면 ‘없음’이라고 적어 주세요."></textarea></label>
      </div>
      <label>문의 내용 (선택)<textarea name="문의" rows="3" maxlength="600" placeholder="건강정보는 위의 주의사항 칸에만 적어 주세요."></textarea></label>
      <input hidden name="_honey" autocomplete="off" tabindex="-1">
      <h2>약관 및 개인정보 동의</h2>
      <div class="terms"></div>
      <div class="guardian" hidden>
        <strong>만 14세 미만 수강생</strong>
        <button type="button" aria-expanded="false">법정대리인 확인</button>
        <div hidden>
          <p>법정대리인이 직접 작성해 주세요. 요가원에서 연락해 동의를 확인한 뒤 등록을 진행합니다.</p>
          ${special ? '<p>위 보호자 이름과 연락처를 사용합니다.</p>' : '<label>법정대리인 이름<input name="대리인" maxlength="40"></label><label>법정대리인 연락처<input name="대리인번호" type="tel" maxlength="20"></label>'}
          <label class="agree"><input type="checkbox" name="대리인확인"> 수강생의 법정대리인으로서 위에 선택한 항목에 동의합니다.</label>
        </div>
      </div>
      <button class="${special ? 'action' : 'btn'}" type="submit">${special?'특강 신청하기':'수업 등록 신청하기'}</button>
    </fieldset>
    <p role="status"></p>`
  const terms=[
    ['personal','개인정보 수집 및 이용',true,'수업 접수와 연락을 위해 이름, 연락처, 성별, 나이, 운동 경험, 신청 수업과 선택 입력 내용, 해당 시 법정대리인 정보 및 동의 내역을 수집합니다. 관리자 접수함과 요가원 이메일에 각각 삭제 시까지 보관하며 메일 전송 서비스 FormSubmit은 30일간 보관합니다. 동의를 거부할 수 있으나 온라인 신청이 제한됩니다.'],
    ['health','건강정보 수집 및 이용',true,'안전하고 편안한 수련을 위해\n회원님의 몸 상태에 맞는 수업을 진행하기 위해 현재 불편한 부위나 부상 이력, 질환 등 수련 시 주의해야 할 사항을 알려주세요.\n작성해 주신 내용은 안전한 수업 진행 및 개인별 지도 목적으로만 사용됩니다. 신청 내역을 삭제할 때까지 관리자 접수함에 보관하며 이메일과 엑셀에는 포함되지 않습니다. 동의를 거부할 수 있으나 온라인 신청이 제한됩니다.'],
    ['safety','수련 안전수칙 확인',true,'수업 전 몸 상태를 살피고 무리한 동작은 피해주세요. 불편하거나 통증이 느껴지면 동작을 멈추고 강사에게 알려주세요. 기구는 강사의 안내에 따라 사용해 주세요.'],
    ['rules','수강·환불 및 수련실 이용 규정 확인',true,currentRules],
    ['photo','초상권 사용 동의 (얼굴 모자이크)',false,'수업 중 사진과 영상을 촬영하고, 요가원 소개 및 홍보를 위해 홈페이지, 인스타그램, 네이버 블로그에 게시하는 데 동의합니다. 공개 전 사진과 영상에 나온 모든 수강생의 얼굴을 모자이크 처리합니다. 동의 철회 또는 홍보 종료 시까지 사용하며 요가원에 철회를 요청할 수 있습니다. 동의하지 않아도 신청할 수 있습니다.']
  ]
  for (const [id,title,required,text] of terms) {
    const row=document.createElement('div')
    if(id==='health') form.querySelector('#healthGuide').textContent=text
    row.innerHTML=`<div class="termLine"><label><input type="checkbox" ${required?'required':''}><span>${title}</span>${required?'':'<small>선택</small>'}</label>
      <button type="button" aria-expanded="false" aria-label="${title} 자세히 보기" aria-controls="term-${id}"><span>자세히 보기</span></button></div>
      <div class="termBody" id="term-${id}" hidden><div class="wording"></div></div>`
    const body=row.lastElementChild, toggle=row.querySelector('button'), check=row.querySelector('input')
    check.dataset.term=id
    body.firstChild.textContent=text
    if(id==='rules')emphasizeAttendance(body.firstChild)
    const open=show=>{
      body.hidden=!show
      toggle.setAttribute('aria-expanded',String(show))
    }
    toggle.onclick=()=>open(body.hidden)
    form.querySelector('.terms').append(row)
  }
  const guardian=form.querySelector('.guardian'), verify=guardian.querySelector('button')
  const guardianFields=guardian.querySelectorAll('input')
  function revealGuardian(show){
    guardian.lastElementChild.hidden=!show
    verify.setAttribute('aria-expanded',String(show))
  }
  verify.onclick=()=>revealGuardian(guardian.lastElementChild.hidden)
  const age=form.elements['나이']
  function updateGuardian(){
    const child=age.valueAsNumber>0 && age.valueAsNumber<14
    guardian.hidden=!child
    for(const input of guardianFields){
      input.disabled=!child
      input.required=child
      if(!child) {input.checked=false; if(input.type!=='checkbox')input.value=''}
    }
    if(!child) revealGuardian(false)
  }
  age.oninput=updateGuardian
  guardian.addEventListener('invalid',()=>revealGuardian(true),true)
  for (const field of form.querySelectorAll('label > [required],.guardian input')) {
    const mark = document.createElement('span')
    mark.className = 'required-mark'
    mark.textContent = '*필수'
    mark.setAttribute('aria-hidden','true')
    if (field.type === 'checkbox') field.parentElement.append(mark)
    else field.before(mark)
  }
  updateGuardian()
  const healthField=form.elements.건강정보
  healthField.oninput=()=>healthField.setCustomValidity(healthField.value.trim()?'':'해당 사항이 없으면 없음이라고 적어 주세요.')
  const status = form.querySelector('[role=status]')
  const fields = form.querySelector('fieldset')
  const phone = form.elements['연락처']
  const name = form.elements['이름']
  const {운동경험}=form.elements
  운동경험.oninput=()=>운동경험.setCustomValidity(운동경험.value.trim()?'':'운동 경험이 없으면 없음이라고 적어 주세요.')
  name.oninput = () => name.setCustomValidity(name.value.trim() ? '' : '이름을 입력해 주세요.')
  for(const el of [phone,form.elements.대리인번호].filter(Boolean))
    el.oninput = () => el.setCustomValidity(/^\+?\d{8,15}$/.test(el.value.replace(/[ ()-]/g,'')) ? '' : '연락처를 확인해 주세요.')
  if(form.elements.대리인) form.elements.대리인.pattern='.*\\S.*'
  form.onsubmit = async event => {
    event.preventDefault()
    if (fields.disabled || form.elements._honey.value) return
    if (available && !available()) {
      status.textContent = '접수가 마감된 특강입니다.'
      return
    }
    updateGuardian()
    healthField.oninput()
    if(!form.reportValidity()) return
    const {건강정보:healthText='',대리인확인,...data} = Object.fromEntries(new FormData(form))
    const choices=terms.map(([id,title])=>({
      title,accepted:form.querySelector('[data-term="'+id+'"]').checked,
      text:form.querySelector('#term-'+id).textContent
    }))
    const health=choices[1].accepted?healthText.trim():''
    if (!data.운동경험.trim()) {
      운동경험.oninput()
      form.reportValidity()
      return
    }
    data.동의내역=choices.map(c=>c.title+' '+(c.accepted?'동의':'미동의')).join('\n')
    if(대리인확인) data.법정대리인='동의 확인 연락 필요'
    data.유형 = special ? '특강 신청' : '수업 등록'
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
    const record = {
      consent:{choices,guardian:대리인확인?{name:data.대리인 || data.보호자,phone:data.대리인번호 || data.연락처}:null},
      kind:data.유형, name:(data.보호자 || data.이름).trim(),
      phone:data.연락처.replace(/[ ()-]/g,''), course:special || data.수업,
      message:[dates && '수업 기간 '+dates, data.성별 && '성별 '+data.성별, data.나이 && '만 '+data.나이+'세',
        data.희망시간 && '희망 시간 '+data.희망시간, data.수강권 && '희망 수강권 '+data.수강권,
        '운동 경험 '+data.운동경험, data.문의 && '문의 '+data.문의,
        health && '[건강정보 수집 동의] '+health].filter(Boolean).join('\n')
    }
    async function savePrivate() {
      const {url,publishableKey} = window.ayusConfig
      if (!url || !publishableKey) return false
      const res = await fetch(url.replace(/\/$/,'')+'/rest/v1/ayus_requests',{
        method:'POST',headers:{apikey:publishableKey,'Content-Type':'application/json',Prefer:'return=minimal'},
        body:JSON.stringify(record),signal:controller.signal
      })
      return res.ok
    }
    async function sendMail() {
      const response = await fetch('https://formsubmit.co/ajax/'+form.dataset.email,{
        method:'POST', headers:{Accept:'application/json','Content-Type':'application/json'},
        body:JSON.stringify(data), signal:controller.signal
      })
      const result = await response.json()
      if (/activat|confirm your email/i.test(result.message || '')) {
        return 'activation'
      }
      return response.ok && [true,'true'].includes(result.success)
    }
    try {
      if (!await savePrivate().catch(()=>false)) {
        status.textContent='신청서를 저장하지 못했습니다. 다시 시도하거나 문자로 문의해 주세요.'
        return
      }
      await sendMail().catch(()=>false)
      form.reset()
      fields.hidden = true
      status.textContent = '신청서를 보냈습니다. 요가원에서 확인 후 연락드릴게요.'
    } catch {
      status.textContent = '전송을 확인하지 못했습니다. 연결을 확인하고 다시 시도하거나 문자로 문의해 주세요.'
    } finally {
      clearTimeout(timer)
      fields.disabled = fields.hidden
    }
  }
  return form
}

window.renderInfo = (data) => {
  const rules=['rules','refund','studio'].map(key=>window.displayLabel(data.labels,key)+'\n'+(data.text[key] ?? ayus.descriptions[key][1]).replaceAll(' | ','　')).join('\n\n')
  if(rules!==currentRules){
    currentRules=rules
    const wording=document.querySelector('#term-rules .wording')
    if(wording){
      wording.textContent=rules
      emphasizeAttendance(wording)
      document.querySelector('[data-term=rules]').checked=false
    }
  }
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
  const hours = document.querySelector('#hours')
  if (hours) {
    const sms=document.querySelector('#sms')
    sms.textContent='문자 상담　'+info.phone
    sms.href='sms:'+info.phone.replace(/[^+0-9]/g,'')
    const kakao=document.querySelector('#kakao')
    const link=window.kakaoLink(info.kakao)
    kakao.textContent=link?'카카오톡 상담 ↗':'카카오톡 상담 (준비 중)'
    if (link) kakao.href=link
    else kakao.removeAttribute('href')
    kakao.setAttribute('aria-disabled',String(!link))
    document.querySelector('#parking').textContent=info.parking
    document.querySelector('.parking').hidden=!info.parking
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
  const select = form.elements['수업']
  const courses = ayus.cardKeys.map(key=>window.displayLabel(labels,key))
  courses.forEach((course,i)=>{
    if (!select.options[i+1]) select.add(new Option(course,course))
    else select.options[i+1].textContent = select.options[i+1].value = course
  })
}

let postList=[], postIndex=0
function displayPosts() {
  const bar=document.getElementById('bulletin')
  const detail=document.getElementById('noticeDetail')
  if (!bar && !detail) return
  const today=holiday.today()
  const active=postList.filter(p=>p.start<=today && today<=p.end)
    .sort((a,b)=>Number(b.urgent)-Number(a.urgent))
  if (detail) {
    const id=new URLSearchParams(location.search).get('id')
    const post=active.find(p=>p.id===id)
    document.querySelector('h1').textContent=post?.title || '공지사항'
    detail.textContent=post?.body || '게시 중인 공지가 없습니다.'
    return
  }
  bar.hidden=!active.length
  if (!active.length) return
  postIndex%=active.length
  const post=active[postIndex]
  bar.classList.toggle('urgent',!!post.urgent)
  bar.innerHTML='<div class="wrap"><a><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 9h5l12-5v15L8 14H3zM5 14l2 7h3l-2-7"/></svg><b></b><span></span> →</a></div>'
  const link=bar.querySelector('a')
  link.href='notice.html?id='+encodeURIComponent(post.id)
  link.querySelector('b').textContent=post.urgent?'긴급':'공지'
  link.querySelector('span').textContent=post.title
  if(active.length>1){
    const next=document.createElement('button')
    next.textContent=(postIndex+1)+' / '+active.length+' ›'
    next.setAttribute('aria-label','다음 공지')
    next.onclick=()=>{postIndex++;displayPosts();bar.querySelector('button').focus({preventScroll:true})}
    bar.firstChild.append(next)
  }
}
window.showPosts=posts=>{
  if(JSON.stringify(posts)!==JSON.stringify(postList)) postIndex=0
  postList=posts
  displayPosts()
}
if(['index','notice'].includes(document.body.dataset.page)){
  let day
  function refreshDate(){
    if(day!==holiday.today()){day=holiday.today();displayPosts()}
  }
  setInterval(refreshDate,10000)
  document.addEventListener('visibilitychange',refreshDate)
}
