(function(){
  const petForm = document.getElementById('petForm'); // Formulario de mascotas
  const petsContainer = document.getElementById('petsContainer'); // contenedor de la lista de mascotas
  const submitBtn = document.getElementById('submitBtn'); //boton de enviar fomrulario
  const cancelEditBtn = document.getElementById('cancelEdit'); // boton de cancelar edicion

  let pets = []; // Array de mascotas
  let editingId = null; // ID de la mascota que se está editando, de momento nulo

  const codeRegex = /^[A-Za-z]{3}\d{3}$/; // por narices 3 letras y 3 numeros
  const imageRegex = /^https?:\/\/.*\.(?:png|jpg|jpeg|gif)(\?.*)?$/i; // url de imagen valida

  function formatDate(iso){ // Formatea fecha ISO a local
    if(!iso) return ''; // Si no hay fecha, devuelve cadena vacía
    const d = new Date(iso); // crea objeto fecha
    return d.toLocaleDateString(); // devuelve fecha en formato local
  }

  function setError(id, message){ // establece mensaje de error en elemento con id dado
    document.getElementById(id).textContent = message || ''; // si no hay mensaje, cadena vacía
  }

  function clearErrors(){ // limpia todos los mensajes de error
    ['err-name','err-image','err-date','err-price','err-code'].forEach(id => setError(id,'')); // limpia cada error por id con un forEach dando cadena vacía
  }

  function validateForm(){ // valida los datos del formulario
    clearErrors(); // llama a limpiar errores
    const name = petForm.name.value.trim(); // cada uno de los siguientes, trimea espacios
    const description = petForm.description.value.trim(); 
    const imageUrl = petForm.imageUrl.value.trim();
    const birthdate = petForm.birthdate.value;
    const priceRaw = petForm.price.value;
    const code = petForm.code.value.trim();

    let ok = true; // validacion ok

    if(!name){ setError('err-name','El nombre es obligatorio.'); ok=false; } // si no hay nombre, da error y ok a false
    if(!imageUrl){ setError('err-image','La URL de la imagen es obligatoria.'); ok=false; } // si no hay url de imagen, da error y ok a false
    else if(!imageRegex.test(imageUrl)){ setError('err-image','URL inválida.'); ok=false; } // si no pasa regex, da error y ok a false

    if(!birthdate){ setError('err-date','La fecha de nacimiento es obligatoria.'); ok=false; } //aqui igual que los anteriores
    else {
      const dt = new Date(birthdate + 'T00:00:00'); // obliga a poner una fecha valida
      const today = new Date(); // fecha de hoy
      today.setHours(0,0,0,0); // pone horas a 0 para comparar solo fechas
      if(isNaN(dt.getTime())){ setError('err-date','Fecha inválida.'); ok=false; } // si no es una fecha valida, da error y ok a false
      else if(dt > today){ setError('err-date','La fecha no puede ser futura.'); ok=false; } // si la fecha es futura, da error y ok a false
    }

    const price = Number(priceRaw); // convierte precio a numero
    if(priceRaw === '' || isNaN(price)){ setError('err-price','El precio es obligatorio.'); ok=false; } // si no hay precio o no es numero, da error y ok a false
    else if(price <= 0){ setError('err-price','El precio debe ser mayor que cero.'); ok=false; } // si precio es menor o igual a 0, da error y ok a false

    if(!code){ setError('err-code','El código es obligatorio.'); ok=false; } // si no hay codigo, da error y ok a false
    else if(!codeRegex.test(code)){ setError('err-code','Formato inválido.'); ok=false; } // si no pasa regex, da error y ok a false

    return { ok, data: { name, description, imageUrl, birthdate, price, code } }; // devuelve ok y los datos del formulario
  }

  function renderPets(){ // renderiza la lista de mascotas
    petsContainer.innerHTML = '';
    if(pets.length === 0){
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'No hay mascotas todavía. Añade una con el formulario.';
      petsContainer.appendChild(empty);
      return; //si no hay mascotas, muestra mensaje y sale
    }
    const grid = document.createElement('div'); // crea contenedor de mascotas
    grid.className = 'pets';

    pets.forEach(pet => { // por cada mascota, crea tarjeta
      const card = document.createElement('article');
      card.className = 'pet-card';
      card.setAttribute('data-id', pet.id);

      const imgWrap = document.createElement('div'); imgWrap.className='pet-image'; //wrap de imagen
      const img = document.createElement('img'); img.src = pet.imageUrl; img.alt = pet.name; // imagen
      img.onerror = function(){
        this.src = 'data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"240\" height=\"160\"><rect width=\"100%\" height=\"100%\" fill=\"#f3f4f6\"/><text x=\"50%\" y=\"50%\" dominant-baseline=\"middle\" text-anchor=\"middle\" fill=\"#6b7280\" font-family=\"Arial\" font-size=\"14\">Imagen no válida</text></svg>';
      }; // si la imagen no carga, pone una imagen por defecto
      imgWrap.appendChild(img); // añade imagen al wrap

      const meta = document.createElement('div'); meta.className='pet-meta'; 
      const nameEl = document.createElement('div'); nameEl.className='pet-name'; nameEl.textContent = pet.name;
      const codeEl = document.createElement('div'); codeEl.className='pet-code'; codeEl.textContent = pet.code;
      meta.appendChild(nameEl); meta.appendChild(codeEl);

      const desc = document.createElement('div'); desc.className='pet-desc'; desc.textContent = pet.description || '';

      const bottom = document.createElement('div'); bottom.style.display='flex'; bottom.style.justifyContent='space-between'; bottom.style.alignItems='center';
      const left = document.createElement('div'); left.innerHTML = `<div class='pet-price'>€${Number(pet.price).toFixed(2)}</div><div style='font-size:0.85rem;color:#6b7280'>Nac.: ${formatDate(pet.birthdate)}</div>`;
      const actions = document.createElement('div'); actions.className='pet-actions';

      const viewBtn = document.createElement('button'); viewBtn.className='btn-small btn-view'; viewBtn.textContent='Ver';
      viewBtn.addEventListener('click', ()=> viewPet(pet.id));

      const editBtn = document.createElement('button'); editBtn.className='btn-small btn-edit'; editBtn.textContent='Editar';
      editBtn.addEventListener('click', ()=> startEditPet(pet.id));

      const delBtn = document.createElement('button'); delBtn.className='btn-small btn-delete'; delBtn.textContent='Eliminar';
      delBtn.addEventListener('click', ()=> deletePet(pet.id));

      //todo esto son divs y botones que se añaden a la tarjeta

      actions.append(viewBtn, editBtn, delBtn); // añade botones a acciones
      bottom.append(left, actions); // añade izquierda y acciones a bottom

      card.append(imgWrap, meta, desc, bottom); // añade todo a la tarjeta
      grid.appendChild(card); // añade tarjeta al grid
    });

    petsContainer.appendChild(grid);// añade grid al contenedor de mascotas
  }

  function addPet(petData){
    pets.push({ ...petData, id: generateId() });
    renderPets();
  } // añade mascota al array y renderiza 

  function updatePet(id, petData){
    const idx = pets.findIndex(p=>p.id===id);
    if(idx === -1) return false;
    pets[idx] = { ...pets[idx], ...petData };
    renderPets();
    return true;
  } //actualiza mascota en el array y renderiza 

  function deletePet(id){
    if(!confirm('¿Seguro que quieres eliminar esta mascota?')) return;
    pets = pets.filter(p=>p.id!==id);
    if(editingId === id) cancelEdit();
    renderPets();
  } // elimina mascota del array y renderiza

  function viewPet(id){
    const p = pets.find(x=>x.id===id);
    if(!p) return;
    alert(`Nombre: ${p.name}\\nCódigo: ${p.code}\\nPrecio: €${Number(p.price).toFixed(2)}\\nNacimiento: ${formatDate(p.birthdate)}\\n\\nDescripción:\\n${p.description || '(sin descripción)'}\\n\\nImagen: ${p.imageUrl}`);
  } // muestra alerta con datos de la mascota (se que no es lo mejor, pero es lo que hay tomás xd)

  function startEditPet(id){
    const p = pets.find(x=>x.id===id);
    if(!p) return;
    editingId = id;
    petForm.name.value = p.name;
    petForm.description.value = p.description || '';
    petForm.imageUrl.value = p.imageUrl;
    petForm.birthdate.value = p.birthdate;
    petForm.price.value = p.price;
    petForm.code.value = p.code;
    submitBtn.textContent = 'Actualizar Mascota';
    cancelEditBtn.style.display = 'inline-block';
    window.scrollTo({top:0,behavior:'smooth'});
  } // carga datos de la mascota en el formulario para editarlos

  function cancelEdit(){
    editingId = null;
    petForm.reset();
    clearErrors();
    submitBtn.textContent = 'Agregar Mascota';
    cancelEditBtn.style.display = 'none';
  } // cancela la edicion y resetea el formulario

  function generateId(){
    return 'pet_' + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  } // genera ID unico

  petForm.addEventListener('submit', e => {
    e.preventDefault();
    const validated = validateForm();
    if(!validated.ok) return;
    const data = validated.data; // datos validados

    if(editingId){
      updatePet(editingId, data);
      cancelEdit(); // despues de actualizar, cancela edicion
    } else {
      addPet(data);
      petForm.reset(); // resetea formulario despues de añadir
    }
  });

  cancelEditBtn.addEventListener('click', cancelEdit); // evento para cancelar edicion

  // renderiza inicialmente

  renderPets();
})();
