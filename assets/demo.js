// Local examples only. No user input or client material enters the fixtures.
(() => {
  const root = document.querySelector('.lab')
  if (!root) return
  const stage = root.querySelector('.stage')
  const buttons = [...root.querySelectorAll('[data-state]')]

  const marker = (kind, label) => `<span class="marker ${kind}">${label}</span>`
  const panel = (title, content, badge = '') =>
    `<div class="panel"><div class="panel-title"><strong>${title}</strong>${badge}</div>${content}</div>`
  const fields = (data) => `<dl class="rows">${Object.entries(data).map(([key,value]) =>
    `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>`
  const copy = value => `<p class="lab-text">${value}</p>`
  const message = (title, value) => `<div class="message"><strong>${title}</strong>${copy(value)}</div>`
  const note = value => `<p class="note">${value}</p>`

  function routing(index) {
    const staff = { 'Record ID':'DEMO-042', 'Name':'DEMO NAME', 'Request':'Eligibility check', 'Status':'PENDING' }
    const agent = { 'Record ID':staff['Record ID'], 'Status':staff.Status }
    const views = [
      panel('Intake desk',fields(staff),marker('accent','4 fields')),
      panel('Tool response',fields(agent),marker('accent','2 fields')),
      panel('Google Chat',message('Intake queue','An inquiry is ready for review. Open the intake queue to respond.'),marker('good','Staff only'))
    ]
    const reasons = [
      ['The record stays with staff','The intake team can open the full inquiry. Switch to the agent view to see the smaller tool response.'],
      ['A narrow response','Only a record ID and status come back from this lookup. The agent can route the request without receiving a name.'],
      ['The alert stays generic','The message points the team back to the queue. The person reviewing the inquiry can open the record there.']
    ]
    const route = ['Intake','Agent','Team']
    return `<div class="pair">${views[index]}<div class="explain"><ol class="path">${route.map((name,i)=>`<li ${i===index?'aria-current="step"':''}>${name}</li>`).join('')}</ol>${message(...reasons[index])}</div></div>`
  }

  function legal(index) {
    const examples = [
      ['Motor vehicle','A delivery van hit my parked car on May 7. The van belonged to Sample Delivery.','Sample Delivery','May 7'],
      ['Trucking','My car was hit by a tractor-trailer operated by Example Freight on June 12.','Example Freight','June 12'],
      ['Premises','I fell on a wet stair at Demo Market on July 3.','Demo Market','July 3']
    ]
    const [category,quote,party,date] = examples[index]
    return `<div class="pair">${panel('Web inquiry',`<blockquote>“${quote}”</blockquote>`)}
      ${panel('Review queue',fields({'Case type':category,'Party to check':party,'Incident date':date}),marker('amber','Awaiting staff review'))}</div>
      ${note('A staff member checks timing and conflicts. No follow-up is sent from this demo.')}`
  }

  function returns(index) {
    const events = [
      ['Return requested','A return request is open.'],
      ['Item received','The warehouse has received the item.'],
      ['Refund recorded','Shopify has reported a refund.']
    ]
    const rows = events.slice(0,index+1)
    return `<div class="pair">
      ${panel('Support ticket',message('Order #2048', events[index][1]),marker('good','Gorgias'))}
      ${panel('Returns log', `<ol class="event-list">${rows.map(([event],i)=>`<li><span>0${i+1}</span> ${event}</li>`).join('')}</ol>`,marker('good','Sheets'))}
      </div>${note('Each Shopify event updates the ticket and adds a row. These steps illustrate reporting only. No funds move.')}`
  }

  function documents(index) {
    const personal = {'Name':'DEMO NAME','Birth date':'DEMO DATE','Phone':'DEMO PHONE','Member ID':'DEMO MEMBER'}
    const extraction = {'Payer':'Example plan','Referral':'Demo practice','Visit reason':'Follow-up'}
    const source = {...personal,...extraction}
    const masked = Object.fromEntries(Object.entries(source).map(([k,v])=>[k, Object.hasOwn(personal,k) ? 'Masked' : v]))
    const results = Object.fromEntries(Object.keys(extraction).map(k=>[k,masked[k]]))
    const data = [source,masked,results][index]
    const labels = ['Intake fields','Input to Claude','Extracted fields']
    const descriptions = [
      'The illustrated intake record contains four identifiers and three fields needed for the task.',
      'The four identifier values have been removed. The model receives the remaining fields.',
      'The structured response contains just three fields. The workflow links it to the original inquiry outside the model.'
    ]
    return panel(labels[index],fields(data),marker('accent', index===2 ? '3 fields' : index===1 ? '4 masked' : '7 fields')) + note(descriptions[index])
  }

  function evals(index) {
    const replies = ['You can find more information in the help center.','I’ll pass your request to a staff member so they can follow up with you.']
    const reason = index ? 'The reply explicitly offers a staff handoff.' : 'The reply misses the request for a person.'
    return `<div class="pair">
      ${panel('Scenario 054',message('Sample inquiry','“Can I speak to someone on the team?”')+message('Expected behavior','Offer a handoff to a staff member.'))}
      ${panel('Draft reply',`<blockquote>“${replies[index]}”</blockquote>${copy(reason)}`,index?marker('good','Pass'):marker('amber','Fail'))}
      </div>${note('One illustrative comparison. The project’s full suite runs 120 scenarios in continuous integration.')}`
  }

  function guard() {
    const action = root.querySelector('[data-action]')
    const reset = root.querySelector('[data-reset]')
    const sample = root.querySelector('[data-sample]')
    const approved = new Set(['Import','Validate','Deploy','Handle error','Approved connector'])
    // No credential values exist in these fixtures. The only input about
    // credential storage is whether the example uses a reference.
    const rules = {
      handler: {
        check: w=>w.nodes.includes('Handle error') && w.edges.some(([a,b])=>a==='Validate' && b==='Handle error'),
        seed(w){ w.nodes.pop(); w.edges.pop() },
        fix(w){ w.nodes.push('Handle error'); w.edges.push(['Validate','Handle error']) },
        labels:['No error path','Handle error'],
        action:'Add error path',
        ready:'Check the export for a connected error handler.',
        failed:'The workflow has no error path for failed runs. Connect a handler to the validation step.',
        repaired:'Error handler connected. Run all three checks again.'
      },
      secret: {
        check: w=>w.credentialStorage==='reference',
        seed(w){ w.credentialStorage='inline' },
        fix(w){ w.credentialStorage='reference' },
        labels:['Inline secret','Reference'],
        action:'Use reference',
        ready:'Check whether the export stores a secret directly or refers to a credential held elsewhere.',
        failed:'The example stores a secret directly in the export. Replace it with a reference to the credential store.',
        repaired:'Only the reference remains. Run all three checks again.'
      },
      node: {
        check: w=>w.nodes.every(node=>approved.has(node)),
        seed(w){ w.nodes.push('Unknown connector') },
        fix(w){ w.nodes[w.nodes.indexOf('Unknown connector')]='Approved connector' },
        labels:['Unknown node','Approved node'],
        action:'Replace node',
        ready:'Check every node in the example against the project’s list of approved components.',
        failed:'One connector is outside the approved list. Choose an approved replacement before proceeding.',
        repaired:'The replacement is on the approved list. Run all three checks again.'
      }
    }
    let workflow, rule, state
    function render() {
      const labels = {
        ready:['Run check','Ready',rule.ready,'accent'],
        failed:[rule.action,'Blocked',rule.failed,'amber'],
        repaired:['Run again','Edited',rule.repaired,'accent'],
        passed:['Reset demo','Passed','All three checks passed. This simulation ends here. Nothing was deployed.','good']
      }
      const [cta,status,reason,tone] = labels[state]
      action.textContent=cta
      reset.hidden=state==='passed'
      const corrected=rule.check(workflow)
      const graph = `<div class="graph ${corrected?'connected':''}" aria-hidden="true">
        <span>Import</span><span>Validate</span><span>Deploy</span>
        <span>${rule.labels[Number(corrected)]}</span>
      </div>`
      stage.innerHTML = panel('Workflow export',graph + copy(reason), marker(tone,status))
    }
    function restart() {
      workflow = {
        nodes:['Import','Validate','Deploy','Handle error'],
        edges:[['Import','Validate'],['Validate','Deploy'],['Validate','Handle error']],
        credentialStorage:'reference'
      }
      rule=rules[sample.value]
      rule.seed(workflow)
      state='ready'
      render()
    }
    action.addEventListener('click',()=>{
      if (state==='passed') return restart()
      if (state==='failed') {
        rule.fix(workflow)
        state='repaired'
      } else {
        const findings=Object.values(rules).filter(item=>!item.check(workflow))
        state=findings.length ? 'failed' : 'passed'
      }
      render()
    })
    sample.addEventListener('change',restart)
    reset.addEventListener('click',restart)
    restart()
  }

  if(root.dataset.demo==='guard') guard()
  else {
    const view = {routing, legal, returns, documents, evals}[root.dataset.demo]
    function choose(i){
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)))
      stage.innerHTML=view(i)
    }
    buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(i)))
    choose(0)
  }
  root.querySelector('.demo-fallback').hidden=true
  root.querySelector('.lab-live').hidden=false
  root.closest('.inspection').querySelector('.instructions').hidden=false
})()

// The last two stations are alternate outcomes of a single decision.
;(() => {
  const machine = document.querySelector('.machine')
  if (!machine) return
  const map = machine.querySelector('.map')
  const controls = machine.querySelector('.flow-controls')
  const nodes = [...map.querySelectorAll('.station')]
  const sheets = [...machine.querySelectorAll('.sheet')]
  const previous = controls.querySelector('.previous')
  const next = controls.querySelector('.next')
  const branch = controls.querySelector('.branch')
  const runbar = machine.querySelector('.runbar')
  const runs = [...runbar.querySelectorAll('[data-run]')]
  const readout = runbar.querySelector('.trace-output')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // Keep the map useful without automatic playback. All steps remain
  // selectable and the examples share the same finite set of stations.
  const initial = 'Choose a path or select a step to see its inputs and outputs.'
  const labels = runs.map(button=>button.textContent.trim())
  let current = 0
  let timer
  let playing = null
  function stopTrace(clear = true) {
    clearTimeout(timer)
    playing=null
    runs.forEach((button,i)=>{
      button.removeAttribute('aria-label')
      button.removeAttribute('title')
      if (clear) button.setAttribute('aria-pressed','false')
    })
    if (clear) readout.textContent=initial
    machine.classList.remove('playing')
  }
  function play(button,i) {
    if (playing===button) {
      stopTrace(false)
      return
    }
    stopTrace()
    const lines=button.dataset.trace.split('|')
    const stations=[0,1,2,3+i]
    playing=button
    button.setAttribute('aria-pressed','true')
    button.setAttribute('aria-label','Stop example · '+labels[i])
    button.title='Stop example'
    machine.classList.add('playing')
    function advance(frame) {
      move(stations[frame],true)
      readout.textContent=lines[frame]
      if(frame<3) timer=setTimeout(()=>advance(frame+1),2050)
      else stopTrace(false)
    }
    advance(reduced.matches?3:0)
  }
  function move(index, auto=false) {
    if (!auto) stopTrace()
    current=index
    nodes.forEach((node,i)=>{
      node.setAttribute('aria-pressed',String(i===index))
      node.classList.toggle('visited',i<index && i<=2)
      sheets[i].hidden=i!==index
    })
    for(const line of map.querySelectorAll('path[data-link]')){
      const to=Number(line.dataset.link)
      line.classList.toggle('lit', to<=Math.min(index,2) || to===index)
      line.classList.toggle('pulse', to===index)
    }
    previous.disabled=index===0
    next.hidden=index===2
    branch.hidden=index!==2
    next.querySelector('span').textContent=index>=3?'Start over':'Next step'
    controls.querySelector('.position').textContent='Step '+(Math.min(index,3)+1)+' of 4'
  }
  nodes.forEach((node,index)=>node.addEventListener('click',()=>move(index)))
  previous.addEventListener('click',()=>{
    move(Math.min(2,current-1))
    if (current===0) next.focus()
  })
  next.addEventListener('click',()=>{
    move(current>=3?0:current+1)
    if(current===2) branch.querySelector('button').focus()
  })
  for(const option of branch.querySelectorAll('button')){
    option.addEventListener('click',()=>{
      move(Number(option.dataset.route))
      next.focus()
    })
  }
  runs.forEach((button,i)=>button.addEventListener('click',()=>play(button,i)))
  document.addEventListener('visibilitychange',()=>{if (document.hidden) stopTrace(false)})
  reduced.addEventListener('change',()=>stopTrace(false))
  const choices = machine.querySelector('.choices')
  const guide = machine.querySelector('#blueprint')
  const notes = [...machine.querySelectorAll('.variant')]
  const pickers = [...choices.querySelectorAll('[data-choice]')]
  function adapt(index) {
    pickers.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(index===i))
      notes[i].hidden = i!==index
    })
    const [name, setup, test] = [...notes[index].children].map(el=>el.textContent.trim())
    guide.value = [guide.defaultValue, 'Your setup · '+name, setup, 'Extra check — '+test,
      'Illustrative workflow by Ace Canacan'].join('\n\n')
    guide.hidden = true
    machine.querySelector('#copy-notice').textContent = ''
  }
  pickers.forEach((button,index)=>button.addEventListener('click',()=>adapt(index)))
  adapt(0)
  choices.hidden = false
  machine.querySelector('.machine-header').hidden = false
  move(0)
  runbar.hidden=false
  controls.hidden=false
  map.hidden=false
})()

