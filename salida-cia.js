/* Paso previo a salir al cotizador de una compañía (Nación / San Cristóbal / RUS).
   Se activa en cualquier enlace con data-cia. data-rama dice qué seguro es (sin data-rama: Auto). Pide nombre y WhatsApp, con la opción de seguir sin dejarlos.
   Si este archivo no carga, el enlace abre la compañía igual que siempre. */
(function(){
  var links = document.querySelectorAll("a[data-cia]");
  if(!links.length || typeof HTMLDialogElement !== "function" || typeof HTMLDialogElement.prototype.showModal !== "function") return;

  var css = document.createElement("style");
  css.textContent =
    ".sc-dlg{width:min(430px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;box-sizing:border-box;padding:24px;border:0;border-radius:22px;background:#fff;color:var(--navy-deep);font-family:inherit;box-shadow:0 40px 80px -30px rgba(15,35,46,.6);}" +
    ".sc-dlg::backdrop{background:rgba(15,35,46,.55);}" +
    ".sc-top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;}" +
    ".sc-dlg h2{margin:0;font-size:21px;line-height:1.25;color:var(--navy-deep);}" +
    ".sc-x{flex:none;width:40px;height:40px;margin:-6px -8px 0 0;border:0;border-radius:12px;background:var(--bg);color:var(--navy);font-size:24px;line-height:1;cursor:pointer;}" +
    ".sc-dlg p{margin:10px 0 0;font-size:15px;line-height:1.5;color:var(--ink-soft);}" +
    ".sc-dlg label{display:block;margin-top:14px;font-size:13.5px;font-weight:600;}" +
    ".sc-dlg input{display:block;width:100%;height:48px;margin-top:6px;padding:0 14px;box-sizing:border-box;border:1.5px solid var(--line);border-radius:12px;background:#fff;color:var(--navy-deep);font:inherit;font-size:16px;font-weight:400;}" +
    ".sc-dlg input:focus{outline:none;border-color:var(--cyan);box-shadow:0 0 0 3px rgba(46,155,214,.15);}" +
    ".sc-dlg input[aria-invalid=true]{border-color:var(--coral-deep);}" +
    ".sc-err{color:#B93A1F !important;font-weight:600;}" +
    ".sc-go,.sc-skip{display:block;width:100%;min-height:50px;border-radius:14px;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer;}" +
    ".sc-go{margin-top:18px;border:0;background:var(--coral-deep);color:#fff;}" +
    ".sc-skip{margin-top:6px;border:0;background:none;color:var(--navy);font-weight:600;}" +
    ".sc-dlg .sc-priv{margin-top:6px;font-size:12.5px;text-align:center;}" +
    ".sc-dlg a.sc-wa{color:var(--cyan-deep);font-weight:700;}";
  document.head.appendChild(css);

  var d = document.createElement("dialog");
  d.className = "sc-dlg";
  d.setAttribute("aria-labelledby","scTitle");
  d.innerHTML =
    '<div class="sc-top"><h2 id="scTitle"></h2><button type="button" class="sc-x" aria-label="Cerrar">&times;</button></div>' +
    '<div class="sc-paso"><p>Dejanos tu WhatsApp y, si te trabás o querés comparar el precio, te ayudamos.</p>' +
    '<form novalidate><label>Nombre<input type="text" name="nombre" autocomplete="given-name" placeholder="Tu nombre"></label>' +
    '<label>Celular con WhatsApp<input type="tel" name="wa" autocomplete="tel" inputmode="tel" placeholder="11 2345-6789"></label>' +
    '<p class="sc-err" role="alert" hidden></p>' +
    '<button type="submit" class="sc-go"></button></form>' +
    '<button type="button" class="sc-skip">Seguir sin dejar mis datos</button>' +
    '<p class="sc-priv">Usamos tus datos solo para ayudarte con esta cotización.</p></div>' +
    '<div class="sc-listo" hidden><p class="sc-msg" role="status"></p><button type="button" class="sc-go sc-cerrar">Listo</button></div>';
  document.body.appendChild(d);

  var $ = function(s){ return d.querySelector(s); };
  var form = $("form"), err = $(".sc-err"), nombre = form.elements.nombre, wa = form.elements.wa;
  var cia = "", rama = "Auto", clave = "", url = "", origen = "", resuelto = false, enviado = false;
  function ev(n,p){ if(typeof gtag === "function") gtag("event",n,p); }
  function paso(eleccion){ resuelto = true; ev("contratar_online_paso",{origen:origen, aseguradora:clave, eleccion:eleccion}); }
  function abrirCia(){ window.open(url,"_blank","noopener"); }
  function mostrarListo(texto){ $(".sc-paso").hidden = true; $(".sc-listo").hidden = false; $(".sc-msg").textContent = texto; $(".sc-cerrar").focus(); }

  links.forEach(function(a){
    a.addEventListener("click", function(e){
      if(e.ctrlKey || e.metaKey || e.shiftKey || enviado) return; /* ya dejó sus datos: va directo */
      e.preventDefault();
      cia = a.dataset.ciaNombre; rama = a.dataset.rama || "Auto"; clave = a.dataset.cia; url = a.href; origen = a.dataset.origen || "";
      resuelto = false; err.hidden = true;
      $("#scTitle").textContent = "Vas a cotizar en " + cia;
      form.querySelector(".sc-go").textContent = "Ir a " + cia;
      $(".sc-paso").hidden = false; $(".sc-listo").hidden = true;
      d.showModal();
    });
  });

  form.addEventListener("submit", function(e){
    e.preventDefault();
    var n = nombre.value.trim(), t = wa.value.trim(), dig = t.replace(/\D/g,"").length;
    var malN = n.length < 2, malT = dig < 10 || dig > 13;
    nombre.setAttribute("aria-invalid", malN); wa.setAttribute("aria-invalid", malT);
    if(malN || malT){
      err.textContent = malN && malT ? "Completá tu nombre y tu celular con código de área." : (malN ? "Completá tu nombre." : "Revisá el celular: va con código de área, por ejemplo 11 2345-6789.");
      err.hidden = false; (malN ? nombre : wa).focus(); return;
    }
    err.hidden = true;
    abrirCia(); /* primero abrimos, así el navegador no bloquea la pestaña */
    paso("con_whatsapp");
    mostrarListo("Te abrimos " + cia + " en otra pestaña. Estamos guardando tus datos…");
    var c = cia, k = clave, o = origen, s = rama;
    fetch("https://api.web3forms.com/submit",{
      method:"POST", keepalive:true,
      headers:{"Content-Type":"application/json","Accept":"application/json"},
      body:JSON.stringify({
        access_key:WEB3FORMS_ACCESS_KEY,
        subject:"Nuevo lead · " + s + " · salió a cotizar en " + c + " · " + n,
        from_name:"Web Alpha Group",
        "Nombre":n, "WhatsApp":t, "Seguro":s, "Compañía que eligió":c, "Página":o,
        "Qué hacer":"Fue a cotizar solo a " + c + ". Escribirle hoy para ver si pudo y ofrecerle otras opciones."
      })
    }).then(function(r){ return r.json().then(function(j){ if(!r.ok || !j || j.success !== true) throw new Error("estado " + r.status); }); })
      .then(function(){
        enviado = true;
        ev("generate_lead",{form:"cotizador_compania", aseguradora:k});
        $(".sc-msg").textContent = "¡Listo! Te abrimos " + c + " en otra pestaña. Si te trabás, te ayudamos por WhatsApp.";
      })
      .catch(function(x){
        ev("web3forms_error",{form:"cotizador_compania", message:String(x)});
        $(".sc-msg").innerHTML = 'Te abrimos la compañía en otra pestaña, pero no pudimos guardar tus datos. Si necesitás ayuda, <a class="sc-wa" target="_blank" rel="noopener">escribinos por WhatsApp</a>.';
        $(".sc-wa").href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Hola! Estoy cotizando " + (s === "Auto" ? "mi auto" : "un seguro de " + s) + " en " + c + " desde la web y quiero que me ayuden.");
      });
  });
  $(".sc-skip").addEventListener("click", function(){ paso("sin_datos"); abrirCia(); d.close(); });
  $(".sc-x").addEventListener("click", function(){ d.close(); });
  $(".sc-cerrar").addEventListener("click", function(){ d.close(); });
  d.addEventListener("click", function(e){ if(e.target === d){ var r = d.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
  d.addEventListener("keydown", function(e){ if(e.key === "Escape") e.stopPropagation(); }); /* que no cierre también el cotizador de atrás */
  d.addEventListener("close", function(){ if(!resuelto) paso("cerro"); });
})();
