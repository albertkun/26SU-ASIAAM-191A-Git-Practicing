let mapOptions = {'centerLngLat': [-118.444,34.0709],'startingZoomLevel':5}

const map = new maplibregl.Map({
  container: 'map',
  style: 'https://api.maptiler.com/maps/streets-v2-light/style.json?key=wsyYBQjqRwKnNsZrtci1',
  center: mapOptions.centerLngLat,
  zoom: mapOptions.startingZoomLevel
});

function addMarker(data){
  let longitude = data['Longitude']
  let latitude = data['Latitude'];
  let dataCenterLocation = data['Data Center Location'];
  let experience = data['What has your experience been?'];
  let opinion = data['What is your opinion of data centers?']
  let category = opinion == "Negative" ? "negative" : "notNegative";
  let popup_message;
  if (opinion == "Negative"){
    popup_message = `<h2>Negative</h2> <h3>Location: ${dataCenterLocation}</h3> <p>Experience: ${experience}</p>`
  }
  else{
    popup_message = `<h2>Not Negative</h2> <h3>Location: ${dataCenterLocation}</h3> <p>Experience: ${experience}</p>`
  }

  const newMarkerElement = document.createElement('div');


  newMarkerElement.className = `marker marker-${category}`;


  new maplibregl.Marker({element:newMarkerElement})
    .setLngLat([longitude, latitude])
    .setPopup(new maplibregl.Popup()
      .setHTML(popup_message))
    .addTo(map)
  createButtons(latitude,longitude,dataCenterLocation);
}

function createButtons(lat,lng,title){
    if (!title){
        return;
    }
    const newButton = document.createElement("button");
    newButton.id = "button"+title;
    newButton.innerHTML = title;
    newButton.setAttribute("lat",lat);
    newButton.setAttribute("lng",lng);
    newButton.addEventListener('click', function(){
        map.flyTo({
      center: [lng,lat],
    })
    })
    document.getElementById("contents").appendChild(newButton);
}

const dataUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQZk7AOGiwqBa7xk71h-M0aULJCWehUXSidxzbyN5AjSy3DCul2nnG2EksK-gyxT_GPdkaPzdAMSZtJ/pub?output=csv"

map.on('load', function() {
  createFilterUI();
  Papa.parse(dataUrl, {
    download: true,
    header: true,
    complete: function(results) {
      processData(results.data);
    }
  });
});

function processData(results){
  console.log(results) //for debugging: this can help us see if the results are what we want
  results.forEach(feature => {
    addMarker(feature);
  });
};

function createCheckboxForCategory(category, filterGroup) {
    const container = document.createElement('div');
    container.style.display = 'grid';
    container.style.gridTemplateColumns = 'auto auto 1fr';
    container.style.alignItems = 'center';
    container.style.gap = '8px';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = category;
    input.checked = true;

    const label = document.createElement('label');
    label.setAttribute('for', category);
    label.textContent = category;

    const markerLegend = document.createElement('div');
    markerLegend.className = `marker marker-${category}`;

    container.appendChild(input);
    container.appendChild(label);
    container.prepend(markerLegend);

    filterGroup.appendChild(container);

    input.addEventListener('change', function(event) {
        toggleMarkersVisibility(category, event.target.checked);
    });
}

function createFilterUI() {
  const categories = ['negative', 'notNegative'];
  const filterGroup = document.getElementById('filter-group') || document.createElement('div');
  filterGroup.setAttribute('id', 'filter-group');
  filterGroup.className = 'filter-group';

    document.getElementById("legend").appendChild(filterGroup);

  categories.forEach(category => {
    createCheckboxForCategory(category, filterGroup);
  });
}

function toggleMarkersVisibility(category, isVisible) {
    const markers = document.querySelectorAll(`.marker-${category}`);
    markers.forEach(marker => {
        marker.style.display = isVisible ? '' : 'none';
    });
}