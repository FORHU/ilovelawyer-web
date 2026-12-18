// The body of the ilovelawyer.com gateway page, from the design prototype: the hero, the phone, the
// product cards and the closing band. It is plain HTML the page's scripts (./design) take over, so
// it is kept as the design wrote it. The words in it are English: gateway-ko-text.ts has their Korean,
// and localise() swaps them. The header, footer and dialogs are React (gateway-landing.tsx).

export const GATEWAY_MAIN = `
<section class="sh" id="top">
    <div class="sky" id="sky">
    <img class="skyimg" src="/gateway/sky-golden.jpg" alt="" width="2000" height="1125" fetchpriority="high">
    <img class="person" id="person" width="2000" height="1125" fetchpriority="high" src="/gateway/person-woman.webp" alt="A woman smiling as she reads her case on her phone, against an evening sky">
    <div class="wrap sh-head">
      <h1>Everything, made clear.</h1>
      <p>Organise it. Understand it. Handle it yourself.</p>
      <form class="ask" id="ask" method="post" action="/go/people" autocomplete="off">
        <label class="sr" for="askIn">What's happening? Tell us in a sentence</label>
        <input id="askIn" name="story" type="text" maxlength="300">
        <span class="ask-ph" id="askPh" aria-hidden="true"><span id="askTxt"></span><i></i></span>
        <button type="submit" aria-label="Get started"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
      <a class="hlaw" href="#products" data-pr="2" data-go="products"><span class="bi">⚖</span>Are you a lawyer? <u>See the Legal Terminal</u> →</a>
    </div>
    <div class="wrap glass-stage" aria-hidden="true">
      <div class="g g-chat" id="cChat" data-speed=".10">
        <div class="ctabs"><span class="on">Interview</span><span>Overview</span><span>Documents <i>21</i></span></div>
        <div class="chat">
          <div class="ub">They gave me a letter on 2 April saying my job ends.</div>
          <div class="ar"><span class="ai"><img src="/gateway/mark.png" alt=""></span><div>I've put the letter on your timeline. It says your employment ends on 30 April <span class="cite">Letter-02-Apr.pdf · p.1 ↗</span>. Did anyone talk to you about this before the letter?
            <div class="disc">I put your information in order and explain what it says, so you can handle it yourself. I can't give legal advice.</div></div></div>
        </div>
        <div class="comp"><span class="ic">+</span><span class="ph">Reply…</span><span class="ic">🎙</span><span class="send">↑</span></div>
      </div>
      <div class="g g-folders" id="cDocs" data-speed=".05">
        <div class="crumb"><b>Documents</b> · 21 files</div>
        <div class="fgrid2">
          <div class="fold"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" fill="#fef3c7" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round"/></svg><span><b>Letters <i class="sorted">✦ AI</i></b><small>5 files</small></span></div>
          <div class="fold"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" fill="#fef3c7" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round"/></svg><span><b>Emails <i class="sorted">✦ AI</i></b><small>9 files</small></span></div>
          <div class="fold"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" fill="#fef3c7" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round"/></svg><span><b>Payslips <i class="sorted">✦ AI</i></b><small>4 files</small></span></div>
          <div class="fold"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" fill="#fef3c7" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round"/></svg><span><b>My notes</b><small>3 files</small></span></div>
        </div>
      </div>
      <div class="g g-photo p1" id="cP1" data-speed=".18">Explain this letter</div>
      <div class="g g-doc paper" id="cTime" data-speed=".08">
        <div class="th"><h4>Case timeline</h4><span class="soft">Add event</span></div>
        <ol class="tl">
          <li><h5>Rota changed to early shifts</h5><div class="d">3 March</div><span class="src">Email from line manager</span></li>
          <li><h5>Meeting with HR</h5><div class="d">18 March</div><span class="src">Meeting-notes-18-Mar.pdf</span></li>
          <li><h5>Letter ending the contract</h5><div class="d">2 April</div><span class="src">Letter-02-Apr.pdf · page 1</span></li>
        </ol>
        <div class="sugg">Suggested timeline event<b>Last day of work, 30 April</b><span class="src">From Letter-02-Apr.pdf</span></div>
      </div>
      <div class="g g-pill g-voice p2" id="cP2" data-speed=".12">Show me the source page</div>
    </div>
  </div>
</section>

<section class="ip" id="intoPhone" data-z="1" aria-label="Your case, on your phone">
  <div class="ip-stage">
    <h2 class="ip-l">Stop <br>guessing</h2>
    <div class="ip-r">
      <h2>what it <br>means.</h2>
      <p>Tell us what's happening in your own words. We put it in order and explain it in plain English, with the source for every answer, so you can handle it yourself.</p>
      <a class="ip-btn" href="#products" data-go="products">Get started</a>
    </div>
    <div class="ip-phone" id="ipPhone">
      <div class="ip-island"></div>
      <div class="ip-screen">
        <div class="ip-sb"><b>9:41</b><span>●●● ▮</span></div>

        <div class="ip-scr" id="ipScr"></div>
        <div class="ipv" id="ipv" aria-hidden="true">
          <div class="ipv-read">
            <div class="ipv-orb"></div>
            <h4>Reading your records</h4>
            <p>Email, chats, photos and documents · <b id="ipvN">0</b> items</p>
          </div>
          <div class="ipv-map">
            <div class="ipv-top"><b>Your records</b><span>By date ▾</span></div>
            <div class="ipv-c"><b>Tenancy agreement</b><em></em>Upload · 1 Mar · linked to 3 items</div>
            <div class="ipv-leg"><span><i style="background:#c48a00"></i>New</span><span><i style="background:#252525"></i>Needs a look</span><span><i style="background:#a6a49e"></i>Saved</span><span><i style="border:1.3px dashed #8a8a85"></i>Still missing</span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="cz" id="cz" aria-hidden="true">
      <div class="cz-in">
        <div class="cz-read"><div class="cz-orb"></div><h4>Reading your records</h4><p>Email, chats, photos and documents · <b>42</b> items</p></div>
        <div class="cz-top"><b>Your records</b><span class="cz-pill">By date ▾</span><span class="cz-pill"><i></i>Needs you</span><span class="cz-ask">Ask about your records…</span><span class="cz-n">46 items</span></div>
        <div class="cz-field"><i class="cz-d k" data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d n" data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d k" data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d n" data-g="0"></i><i class="cz-d n" data-g="0"></i><i class="cz-d " data-g="0"></i><i class="cz-d " data-g="1"></i><i class="cz-d " data-g="1"></i><i class="cz-d k" data-g="1"></i><i class="cz-d " data-g="1"></i><i class="cz-d " data-g="1"></i><i class="cz-d " data-g="1"></i><i class="cz-d " data-g="1"></i><i class="cz-d k" data-g="1"></i><i class="cz-d " data-g="1"></i><i class="cz-d " data-g="2"></i><i class="cz-d " data-g="2"></i><i class="cz-d " data-g="2"></i><i class="cz-d k" data-g="2"></i><i class="cz-d n" data-g="2"></i><i class="cz-d " data-g="2"></i><i class="cz-d " data-g="2"></i><i class="cz-d k" data-g="2"></i><i class="cz-d " data-g="2"></i><i class="cz-d " data-g="2"></i><i class="cz-d " data-g="2"></i><i class="cz-d k" data-g="3"></i><i class="cz-d " data-g="3"></i><i class="cz-d " data-g="3"></i><i class="cz-d " data-g="3"></i><i class="cz-d " data-g="3"></i><i class="cz-d n" data-g="3"></i><i class="cz-d n" data-g="3"></i><i class="cz-d k" data-g="3"></i><i class="cz-d n" data-g="3"></i><i class="cz-d n" data-g="3"></i><i class="cz-d k" data-g="3"></i><i class="cz-d k" data-g="3"></i><i class="cz-d m" data-g="4"></i><i class="cz-d m" data-g="4"></i><span class="cz-lb" data-g="0"><b>6 Jan</b> Moving in <i>14</i></span><span class="cz-lb" data-g="1"><b>14 Mar</b> Meter reading <i>9</i></span><span class="cz-lb" data-g="2"><b>12 Apr</b> Notice email <i>11</i></span><span class="cz-lb" data-g="3"><b>10 May</b> Moving out <i>12</i></span><span class="cz-lb miss" data-g="4"><b>Still missing</b> 2</span></div>
        <div class="cz-cards"><div class="cz-set" data-g="0"><div class="cz-k cz-photo"><span><img src="/gateway/snap-inventory.jpg" alt=""></span><p>Check-in inventory · 6 Jan</p></div><div class="cz-k cz-photo"><span><img src="/gateway/snap-tenancy.jpg" alt=""></span><p>Tenancy agreement · p.4</p></div><div class="cz-k cz-note"><small>In plain words</small><p>The agreement says your deposit is protected in a scheme. The certificate should have come by email in January.</p><em>Tenancy agreement, p.4 ↗</em></div></div><div class="cz-set" data-g="1"><div class="cz-k cz-photo"><span><img src="/gateway/snap-meter.jpg" alt=""></span><p>Meter reading · 14 Mar</p></div><div class="cz-k cz-voice"><i>▶</i><s></s><span>0:32<b>Reading taken with the agent</b></span></div><div class="cz-k cz-note"><small>In plain words</small><p>You and the agent both noted the same reading on 14 March.</p><em>Voice note, 0:12 ↗</em></div></div><div class="cz-set" data-g="2"><div class="cz-k cz-mail"><small><b>Letting agent</b>12 Apr</small><h5>Notice to end your tenancy</h5><p>Please find attached notice. The property should be vacated by 10 May…</p></div><div class="cz-k cz-photo"><span><img src="/gateway/snap-phone-email.jpg" alt=""></span><p>The email on your phone</p></div><div class="cz-k cz-note"><small>In plain words</small><p>The notice gives you four weeks. It was sent on 12 April, so your last day is 10 May.</p><em>Email, 12 Apr ↗</em></div></div><div class="cz-set" data-g="3"><div class="cz-k cz-photo"><span><img src="/gateway/snap-flat.jpg" alt=""></span><p>Moving-out day · 10 May</p></div><div class="cz-k cz-chat"><small>Landlord</small><p class="o">Keys are back with you. When will the deposit be returned?</p><p class="m">We’ll check the flat this week.</p></div><div class="cz-k cz-note"><small>In plain words</small><p>Your photos show the flat empty and clean on 10 May. The check-out was not signed yet.</p><em>12 photos, 10 May ↗</em></div></div><div class="cz-set" data-g="4"><div class="cz-k cz-miss"><small>Still missing</small><h5>Signed check-in inventory</h5><p>You have the inventory photo but not the signed copy. Ask the letting agent for it.</p></div><div class="cz-k cz-miss"><small>Still missing</small><h5>Deposit protection certificate</h5><p>Usually sent by email in January. Search your inbox for “deposit”.</p></div></div></div>
        <div class="cz-leg"><span><i style="background:#c48a00"></i>New</span><span><i style="background:#252525"></i>Needs a look</span><span><i style="background:#a6a49e"></i>Saved</span><span><i style="border:1.3px dashed #8a8a85"></i>Still missing</span></div>
      </div>
    </div>
  </div>
</section>



<section class="prx" id="products" aria-labelledby="prH">
 <div class="pr-panel">
  <div class="pr-head rv">
   <span class="pr-pill">Our products</span>
   <h2 id="prH">Everything, made clear. <span>For you,</span> and <span>for lawyers.</span></h2>
   <p>Two tools to handle it yourself. One for the lawyers you might choose later.</p>
  </div>
  <div class="pr-strip"><span>For people</span><b data-go="0">Intake</b><b data-go="1">Case Map</b><i></i><span>For lawyers</span><b data-go="2"><span class="pr-long">Legal </span>Terminal</b></div>
  <div class="pr-row">

  <article class="pr-card" data-k="intake" tabindex="0" aria-label="Intake">
   <div class="pr-media ph" style="--img:url(/gateway/hand-intake2.jpg)" data-iw="1200" data-ih="1600" data-scr="398,359,403,896,44"><img class="ph-img" src="/gateway/hand-intake2.jpg" alt="">
    <div class="pp tp" aria-hidden="true"><div class="pp-scr ts-app">
     <div class="pp-st"><span>9:41</span><span>●●● ▮</span></div>
     <section class="ts">
      <div class="ts-hd"><span>Your story</span><span>New case</span></div>
      <h5 class="ts-h">What happened? Just tell us.</h5>
      <p class="ts-p">Talk the way you’d tell a friend. We’ll ask about anything we need.</p>
      <div class="ts-mic"><i></i><i></i><span><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span></div>
      <p class="ts-tap">Tap to start talking</p>
      <div class="ts-rec" data-t="700"><span class="ts-wv"><b style="--h:30"></b><b style="--h:55"></b><b style="--h:80"></b><b style="--h:45"></b><b style="--h:95"></b><b style="--h:60"></b><b style="--h:35"></b><b style="--h:75"></b><b style="--h:50"></b><b style="--h:90"></b><b style="--h:40"></b><b style="--h:65"></b><b style="--h:85"></b><b style="--h:30"></b><b style="--h:55"></b><b style="--h:70"></b><b style="--h:45"></b><b style="--h:80"></b><b style="--h:35"></b><b style="--h:60"></b></span><small>● Listening · 0:42</small></div>
      <div class="ts-out">Type it instead</div>
     </section>
     <section class="ts" data-t="2600">
      <div class="ts-hd"><span>Recorded</span><span>0:42</span></div>
      <h5 class="ts-h">Tell us what happened</h5>
      <span class="ts-wv st"><b style="--h:30"></b><b style="--h:55"></b><b style="--h:80"></b><b style="--h:45"></b><b style="--h:95"></b><b style="--h:60"></b><b style="--h:35"></b><b style="--h:75"></b><b style="--h:50"></b><b style="--h:90"></b><b style="--h:40"></b><b style="--h:65"></b><b style="--h:85"></b><b style="--h:30"></b><b style="--h:55"></b><b style="--h:70"></b><b style="--h:45"></b><b style="--h:80"></b><b style="--h:35"></b><b style="--h:60"></b></span>
      <div class="ts-box"><span data-t="2900">On 28 February I moved out of my flat and gave the keys back to Kestrel Lettings.</span> <span data-t="3500">They still haven’t returned my deposit.</span> <span data-t="4000">Now they say they’re keeping part of it for repairs, but I left it clean.</span></div>
      <div class="ts-tags" data-t="4500"><span><b>Moved out</b> 28 Feb</span><span><b>Deposit</b> Not returned</span><span><b>Agent</b> Kestrel Lettings</span></div>
      <div class="ts-gold">See what we understood</div>
     </section>
     <section class="ts" data-t="5900">
      <div class="ts-hd"><span>Questions</span><span>1 of 4 details</span></div>
      <div class="ts-bar"><i></i></div>
      <div class="ts-q"><i></i><p>When did you get your keys back to the agent?</p></div>
      <div class="ts-a" data-t="6800">28 February, at their office</div>
      <div class="ts-q" data-t="7500"><i></i><p>Thanks. Do you have photos from moving-out day?</p></div>
      <div class="ts-ch" data-t="8000"><span>Yes, 12 photos</span><span>A few</span><span>No</span></div>
      <div class="ts-in"><i></i><span>Type your answer…</span><b>↑</b></div>
     </section>
     <section class="ts ts-done" data-t="9500">
      <div class="ts-hd"><span>All set</span><span>Saved</span></div>
      <div class="ts-ok">✓</div>
      <h5 class="ts-h c">Your records are ready</h5>
      <div class="ts-row"><span>Your story</span><b>Recorded</b></div>
      <div class="ts-row"><span>Details answered</span><b>4 of 4</b></div>
      <div class="ts-row"><span>Photos added</span><b>12 photos</b></div>
      <div class="ts-row"><span>Original emails</span><b>1 found</b></div>
      <div class="ts-gold">Go to my Home</div>
      <div class="ts-out s">Open my records</div>
     </section>
    </div></div>
    <span class="pr-cap">A deposit story, told in her own words</span>
    <div class="pr-mini"><b>Intake</b><small>For people</small></div>
   </div>
   <div class="pr-body">
    <h3 class="pb-h">Say what happened in <em>your own words</em></h3>
    <ul class="pb-ul">
     <li>Talk or type, in any order. Voice notes, screenshots, emails and photos all count.</li>
     <li>We only ask what’s missing, like the date you got the letter.</li>
     <li>It all becomes one dated story you can read back and change.</li>
    </ul>
    <div class="pb-cta"><a class="pb-btn" href="/go/people" data-start>Get started</a></div>
   </div>
  </article>

  <article class="pr-card on" data-k="casemap" tabindex="0" aria-label="Case Map">
   <div class="pr-media ph" style="--img:url(/gateway/hand-casemap3.jpg)" data-iw="1200" data-ih="1600" data-scr="390,331,419,935,40"><img class="ph-img" src="/gateway/hand-casemap3.jpg" alt="">
    <div class="pp tp" aria-hidden="true"><div class="pp-scr tm-app tn">

 <div class="tn-bar"><span class="tn-pill">&#8801; <span class="tn-mode">All together</span> &#9662;</span><span class="tn-nd"><i></i>Needs you</span><span class="tn-td">Today</span></div>
 <div class="tn-hi"><div class="tn-av">A</div><div><small>Monday 7 December</small><b>Good morning, Amira</b></div></div>
 <p class="tn-sub">Your deposit case: <b>8 things this week</b>. Zoom out to see all 47 items by date.</p>
 <div class="tn-brief"><i>&#9654;</i>Play today&rsquo;s briefing</div>

 <div class="tn-world" aria-hidden="true"></div>
 <div class="tn-grid">
  <div class="tn-col">
   <div class="tn-c"><div class="tn-r"><span class="tn-ic">&#8801;</span><div><b>Deposit certificate</b><small><i class="s"></i>DPS &middot; Mar 2024</small></div></div></div>
   <div class="tn-c"><div class="tn-r"><img src="/gateway/snap-flat.jpg" alt=""><div><b>Move-out photos</b><small><i class="g"></i>12 photos &middot; 28 Feb</small></div></div></div>
   <div class="tn-c"><div class="tn-h">At a glance <span>Today</span></div><div class="tn-st"><span class="a"><em>3</em>new items</span><span class="b"><em>1</em>still missing</span><span><em>47</em>records</span></div></div>
  </div>
  <div class="tn-col">
   <div class="tn-c hot"><div class="tn-r"><span class="tn-or"></span><div><b>Check your photo dates</b><small><i class="g"></i>9:12 today</small></div></div><p>Your reply needs the exact dates of the damp photos.</p><span class="tn-btn">Review it</span></div>
   <div class="tn-c"><div class="tn-h"><span class="red">Reply to the notice</span><span>Due 13 Dec</span></div><div class="tn-big"><em>6</em>days left</div><span class="tn-btn">Build my reply pack</span></div>
   <div class="tn-c"><div class="tn-h"><span class="gold">Next date</span><span>Wed 10 Dec</span></div><div class="tn-big"><em>3</em>days to go</div><p>Inspection by Kestrel Lettings, 11:00.</p><span class="tn-btn ol">Ask to move it</span></div>
  </div>
 </div>
 <div class="tn-ask"><i>+</i><span>Ask about your case, or drop an item here</span><b>&#8593;</b></div>
</div></div>
    <span class="pr-cap">Every record, on the day it happened</span>
    <div class="pr-mini"><b>Case Map</b><small>For people</small></div>
   </div>
   <div class="pr-body">
    <h3 class="pb-h">Every record on <em>one map</em></h3>
    <ul class="pb-ul">
     <li>Each email, photo and file becomes a dot on the day it happened.</li>
     <li>Tap a dot to see the source and what it says in plain words.</li>
     <li>Dashed dots show what’s still missing, so you know what to look for.</li>
    </ul>
    <div class="pb-cta"><a class="pb-btn" href="/go/people" data-start>Get started</a></div>
   </div>
  </article>

  <article class="pr-card" data-k="terminal" tabindex="0" aria-label="Legal Terminal">
   <div class="pr-media ph" style="--img:url(/gateway/lawyer-monitors5.jpg)" data-iw="2000" data-ih="1117" data-focus="1012,480" data-whole="1"><img class="ph-img" src="/gateway/lawyer-monitors5.jpg" alt="">
    <div class="lt-wall" aria-hidden="true"><div class="lt-scr"></div><div class="lt-scr"></div><div class="lt-scr"></div><div class="lt-scr"></div></div>
<div class="mons" aria-hidden="true"><div class="mon" data-q="361,118,995,118,995,479,361,479" data-a="1.756"><i data-r="0,0,1390"></i><i data-r="0,40,1000"></i></div><div class="mon" data-q="1010,119,1664,119,1664,479,1010,479" data-a="1.817"><i data-r="580,235,1010"></i><i data-r="1090,480,510"></i></div><div class="mon" data-q="362,501,995,501,995,848,362,848" data-a="1.824"><i data-r="60,230,1020"></i><i data-r="70,280,520"></i></div><div class="mon" data-q="1009,502,1662,502,1662,848,1009,848" data-a="1.887"><i data-r="830,480,770"></i><i data-r="585,600,520"></i></div></div>
    <span class="pr-cap">Sample matter · fictional case</span>
    <div class="pr-mini"><b>Legal Terminal</b><small>For lawyers</small></div>
   </div>
   <div class="pr-body">
    <h3 class="pb-h">A litigation workspace, <em>arranged your way</em></h3>
    <ul class="pb-ul">
     <li>18 panes, from Case Summary and Evidence &amp; Timeline to Red Team and the AI Legal Assistant.</li>
     <li>Drag, resize and save a layout for each matter.</li>
     <li>Risk labels are preliminary AI assessments, for your own review.</li>
    </ul>
    <div class="pb-cta"><a class="pb-btn" href="/go/lawyers">Open the terminal</a><a class="pb-link" href="/go/lawyers?to=demo">Book a demo</a></div>
   </div>
  </article>

  </div>
 </div>
</section>

<section class="close2" style="--img:url(/gateway/closing-hero.jpg)">
  <div class="wrap cin">
    <h2>Make it clear. Handle it yourself.</h2>
    <a class="obtn" href="/go/people" data-start>Get started</a>
  </div>
</section>
`;
