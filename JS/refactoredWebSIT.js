//TO-DO: Cleaner Code x_x
class SeatGrid {
    static update_css(layoutGrid, cssObject, planRule, seatRule) {
        console.log(cssObject)
        cssObject[seatRule].style['height'] = layoutGrid['seatHeight'] + 'px';
        cssObject[planRule].style['grid-template-columns'] = 'repeat(' + layoutGrid['gridCols'] + ', 1fr)';
    }

    static append_empty(index) {
        let divSeat = document.createElement('div');
        divSeat.setAttribute('id', 'seat_'+index);
        $(ELEMENT_GRID_SHOWPLAN).append(divSeat)
    }
    static append_seat(index) {
        let divSeat = document.createElement('div');

        divSeat.setAttribute('id', 'seat_'+index);
        divSeat.setAttribute('class', 'seat');
        divSeat.setAttribute('name', 'empty seat');
        divSeat.setAttribute('tabindex', ''+0);
        $(ELEMENT_GRID_SHOWPLAN).append(divSeat)
    }

    static draw_grid(layoutSeats) {
        let i = 1
        layoutSeats.forEach(function (/*row*/cell) {
            /*row.forEach(function (cell){*/
            if(cell === 'seat') {
                SeatGrid.append_seat(i);
            }
            else {
                SeatGrid.append_empty(i);
            }
            i++;
            //})
        });
    }

    static unset_seat_NEW(element) {
        element.setAttribute('class', 'seat');
        element.setAttribute('name', 'empty seat');
        element.innerHTML = "";
    }

    static  unset_seats_all() {
        let allSeats = $(ELEMENT_GRID_SHOWPLAN).children()
        for (let e of allSeats) {
            if (e.className === 'seat occupied')
                this.unset_seat_NEW(e);
        }
    }
    static set_seat(id, name) {
        document.getElementById('seat_'+id).setAttribute('class', 'seat occupied');
        document.getElementById('seat_'+id).setAttribute('name', name);
        document.getElementById('seat_'+id).innerHTML = name;

        GLOBAL_assignment[name] = 'seat_'+id;

    }

    static set_seats_fromJSON(data) {
        SeatGrid.unset_seats_all();
        data.forEach(function (pair){
            console.log(pair[1])
            SeatGrid.set_seat(pair[0], pair[1])
        })
    }

    static fill_room(prioritySeat, nameArray, maxSeats) {
        GLOBAL_assignment = {};
        let i = 0;
        //TO-DO: abfangen sodass nicht n Teilnehmer > n Sitze im PriorityLayout ist
        nameArray.forEach(function (name) {
            SeatGrid.set_seat(prioritySeat[i], name);
            i++;
        })
    }
}

function shuffle(list) {
    //Shuffle:  The Fisher-Yates algorithm
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = list[i];
        list[i] = list[j];
        list[j] = temp;
    }
    return list;
}

async function set_global_listData(fileName) {
    try {
        GLOBAL_listFileName = fileName;
        GLOBAL_listData = await getJSON('./Data/attendeeLists/'+fileName+'.json');
        $(ELEMENT_TEXT_SHOWPLAN_LISTNAME).html('Teilnehmerliste: '+GLOBAL_listData['listname']);
        GLOBAL_assignment = {};
        console.log(GLOBAL_listData)
    } catch(e) {
        console.log('ERROR: LIST DATA COULDNT BE LOADED!')
    }
}


async function load_plan(fileName) {
    console.log("await plan");
    let data = await getJSON('./Data/plans/'+fileName+'.json')
    $(ELEMENT_GRID_SHOWPLAN).empty();
    
    GLOBAL_planFileName = fileName;
    GLOBAL_assignment = {};
    
    console.log(data);
    
    $(ELEMENT_TEXT_SHOWPLAN_HEAD).html(data['roomName']);

    SeatGrid.update_css(data['layoutGrid'], GLOBAL_css, CSSRULE_SHOWPLAN_GRID, CSSRULE_SHOW_SEAT);
    SeatGrid.draw_grid(data['layoutSeats']);

    if(!(typeof(data['layoutPriority']) === 'undefined')) {
        GLOBAL_priority = data['layoutPriority'];
    } else {
        console.log("WARNUNG: Plan Layout hat keine Prioritäten Liste")
    }

    console.log("plan loaded");
}

async function load_assigned(fileName){
    let assignedPlan = await getJSON('./Data/assignedPlans/'+fileName+'.json');
    console.log("assigned plan loaded")
    console.log(assignedPlan)



    await load_plan(assignedPlan['planReference']);

    console.log("assigning")
    SeatGrid.set_seats_fromJSON(assignedPlan['assignment']);

    set_global_listData(assignedPlan['attendeeReference']);
    //GLOBAL_listData = getJSON('./Data/attendeeLists/'+GLOBAL_listFileName+'.json');
}

function fill_plan(isShuffle, attendeeList, priorities){
    //TO-DO: Modernize
    SeatGrid.unset_seats_all();

    let prioJSON = {}

    if (typeof(attendeeList)==='undefined')
    {attendeeList = GLOBAL_listData['attendees']}
    if (typeof(attendeeList)==='undefined')
    {console.log("ERROR: NO ATTENDEE LIST LOADED"); return;}
    console.log(attendeeList)

    if (typeof(priorities)==='undefined') {
        prioJSON = GLOBAL_priority;
    } else {
        prioJSON = priorities;
    }

    if(isShuffle) {
        attendeeList = shuffle(attendeeList);
    }

    SeatGrid.fill_room(prioJSON, attendeeList);
}

function creatorGrid_createLayout(cols, rows, size) {
    console.log('Creating Layout')
    $(ELEMENT_GRID_CREEATEPLAN).empty();

    let layoutGrid = {
        "seatHeight": size,
        "gridCols": cols,
        "gridRows": rows
    }

    SeatGrid.update_css(layoutGrid, GLOBAL_css, CSSRULE_CREATEPLAN_GRID, CSSRULE_CREATE_SEAT_NONE)
    SeatGrid.update_css(layoutGrid, GLOBAL_css, CSSRULE_CREATEPLAN_GRID, CSSRULE_CREATE_SEAT)

    for (let i = 0; i < (rows * cols); i++) {
        let cellID = 'createSeat_'+i;
        let cell = creatorGrid_emptySeat(cellID)
        $(ELEMENT_GRID_CREEATEPLAN).append(cell);
        cell.appendChild(creatorGrid_button('create', cellID));
    }

    $('.button_create').click(function (){
        parentCell = this.parentNode;
        console.log('Creating: ' + parentCell.id)

        createorGrid_createSeat(parentCell)
    });

    $(ELEMENT_BUTTON_CREATEPLAN_CREATELAYOUT).hide();
    $(ELEMENT_BUTTON_CREATEPLAN_SAVELAYOUT).show();
    $(ELEMENT_BUTTON_CREATEPLAN_RESETLAYOUT).show();

}
function creatorGrid_emptySeat(cellID) {
    let cell = document.createElement('div')
    cell.setAttribute('id', cellID);
    cell.setAttribute('class', 'create_none');
    cell.setAttribute('name', 'empty cell');
    cell.setAttribute('tabindex', '0');
    return cell;
}

function creatorGrid_button(type, cellID) {
    let button = document.createElement('button');
    button.setAttribute('id', cellID+'_'+type+'Button');
    button.setAttribute('class', 'button_'+type)
    button.innerHTML = type
    return button
}
function createorGrid_createSeat(thisCell) {
    console.log("Creating seat: ");
    let cellID = thisCell.id;
    console.log("Creating seat: "+cellID);

    $('#'+thisCell.id).empty();

    thisCell.className = 'create_seat';

    let prioSelector = document.createElement('input')
    prioSelector.setAttribute('type', 'number');
    prioSelector.setAttribute('class', 'prioSelector')  
    validate_number_input(prioSelector, 1, 256);
    prioSelector.setAttribute('value', 1);
    document.getElementById(cellID).appendChild(prioSelector);
    document.getElementById(cellID).appendChild(creatorGrid_button('remove', cellID))

    $('#'+cellID+'_removeButton').click(function (){
        console.log(cellID);
        let parent = this.parentNode

        $('#'+parent.id).empty();

        parent.className = 'create_none';

        parent.appendChild(creatorGrid_button('create', parent.id))
        $('#'+parent.id+'_createButton').click(function (){
            createorGrid_createSeat(parent);
        })
    });
}
async function creatorGrid_editLayout(fileName) {
    console.log("edit layout")
    let plan = await getJSON('./Data/plans/'+fileName+'.json');
    console.log("LOOK HERE")
    let layoutGrid = plan['layoutGrid'];
    let layoutSeats = plan['layoutSeats'];
    let layoutPriority = plan['layoutPriority'];



    creatorGrid_createLayout(layoutGrid['gridCols'], layoutGrid['gridRows'], layoutGrid['seatHeight']);

    console.log(layoutSeats);


    let grid = $(ELEMENT_GRID_CREEATEPLAN).children();
    let i = 0;
    for (let e of grid) {
        console.log(layoutSeats[i])
        if (layoutSeats[i] === 'seat') {
            createorGrid_createSeat(e);
        }
        i++;
    }

    i = 1
    for (let n of layoutPriority) {
        $('#createSeat_'+(n - 1)+' input').val(i);
        i++;
    }

    $(ELEMENT_INPUT_CREATEPLAN_NAME).val(fileName);
    $(ELEMENT_INPUT_CREATEPLAN_COLS).val(layoutGrid['gridCols']);
    $(ELEMENT_INPUT_CREATEPLAN_ROWS).val(layoutGrid['gridRows']);
    $(ELEMENT_INPUT_CREATEPLAN_SIZE).val(layoutGrid['seatHeight']);
}






function request_files(menuName) {
    return $.ajax({
        type: 'POST',
        url: './PHP/loadFiles.php',
        data: {"menuName": menuName}
    });
}
async function get_files(menuName){
    try {
        let result = await request_files(menuName);
        return JSON.parse(result);
    } catch(error){
        console.log(error);
    }
}
function getJSON(targetURL){
    try {
        return $.ajax({
            type: 'POST',
            url: targetURL,
            dataType: 'json'
        });
    } catch(error) {
        console.log(error);
        return {};
    }
}

function save_data(data, messageElement) {
    let answered = false;
    try {
        let result = $.ajax({
            type: 'POST',
            url: './PHP/writeData.php',
            data: data
        }).done(function (data, textStatus, result){
            answered = true;
            let responseText = result.responseText
            let successType = responseText.split(': ')[0]
            responseText = responseText.split(': ')[1]
            console.log(successType)
            set_save_message(messageElement, successType, responseText)
        });
        console.log('PHP Answer: ')
        console.log(result);
        if(!answered) {
            set_save_message(messageElement, 'ERROR', 'Keine Antwort vom Server!')
        }

    } catch (error) {
        console.log(error);
        set_save_message(messageElement, 'ERROR', 'Fehler beim Senden!')
    }
}

//TO-DO: Clean Code!
function load_select(menuName, Type) {

    let elementId = '' + ELEMENT_CONTENT_SELECT_ + Type;
    console.log(elementId)

    console.log('Loading Options: ' + Type)
    get_files(menuName).then(function (list){
        let i = 1;
        list[0].forEach(function (option_name) {
            let newOption = return_selectOption(i, Type, option_name.split('.json')[0]);
            $(elementId).append(newOption);
            i++;
        })
    });

    console.log("Selection Loaded");

    //WICHTIG! Dieser Workaround ist absolut notwendig da JS irgendwo unter der Haube einen Drecks Schaden hat.s
    add_selectEvents(elementId, Type);
}


function add_selectEvents(elementId, Type) {

    $(elementId).on('mouseover', function () {
        console.log("OKAY TEST TEST")
        $(elementId).unbind('mouseover');

        $('.button_select_select').click(function (){
            $('.button_select_select').unbind('click');

            console.log("SELECT SELECT");
            let parent = this.parentNode;
            let fileName = parent.children.item(0).children.item(0).textContent;

            switch (Type) {
                case 'plan':
                    console.log("Select Plan");
                    load_plan(fileName);
                    switch_menu('MAIN'); //SHOW_PLAN
                    break;
                case 'list':
                    console.log("Select List");
                    set_global_listData(fileName);
                    SeatGrid.unset_seats_all()

                    switch_menu('MAIN'); //SHOW_PLAN
                    //switch_menu...s
                    break;
                case 'assignment':
                    console.log("Select Assigned");

                    GLOBAL_listFileName = '-';
                    GLOBAL_planFileName = '-';

                    switch_menu('MAIN');

                    load_assigned(fileName)
                    break;
                default:
                    console.log("Select INCORRECT TYPE");
                    break;
            }
        });

        $('.button_select_edit').click(function (){
            $('.button_select_edit').unbind('click');
            console.log("SELECT EDIT")

            let parent = this.parentNode;
            let fileName = parent.children.item(0).children.item(0).textContent;

            switch (Type) {
                case 'plan':
                    console.log("Edit Plan");
                    switch_menu('CREATE_PLAN');

                    creatorGrid_editLayout(fileName);

                    console.log("END OF EDIT")
                    break;
                case 'list':
                    console.log("Select List");
                    switch_menu('CREATE_LIST');
                    edit_list(fileName);
                    break;
                case 'assignment':
                    console.log("Edit Assigned");

                    GLOBAL_listFileName = '-';
                    GLOBAL_planFileName = '-';

                    switch_menu('MAIN');

                    load_assigned(fileName);
                    manual_assign();
                    break;
                default:
                    console.log("Edit INCORRECT TYPE");
            }
        });
        $('.button_select_delete').click(function (){
            $('.button_select_delete').unbind('click');
            console.log("DELETE")

            let parent = this.parentNode;
            let fileName = parent.children.item(0).children.item(0).textContent;

            switch (Type) {
                case 'plan':
                    console.log("delete Plan");
                    delete_file(fileName, 'plans');
                    switch_menu('SELECT_PLAN')
                    break;
                case 'list':
                    console.log("delete List");
                    delete_file(fileName, 'attendeeLists');
                    switch_menu('SELECT_LIST');
                    break;
                case 'assignment':
                    console.log("delete Assigned");
                    delete_file(fileName, 'assignedPlans');
                    switch_menu('SELECT_ASSIGNED')
                    break;
                default:
                    console.log("Edit INCORRECT TYPE");
            }
        });
    });
}

function delete_file(fileName, fileType) {
    console.log(fileName)
    try {
        let result = $.ajax({
            type: 'POST',
            url: './PHP/removeFile.php',
            data: {
                "deleteFile": fileName,
                "fileType": fileType
            }
        });
        console.log('PHP Answer: ')
        console.log(result);
    } catch (error) {
        console.log(error);
    }
}


//TO-DO: ????
function return_selectOption(index, Type, name) {
    let container = document.createElement('div');
    container.setAttribute('id', 'element_select_'+index);
    container.setAttribute('class', 'element_select');

    let element_name = document.createElement('div');
    element_name.setAttribute('class', 'select_name select' + Type + '_name');
    let element_name_head = document.createElement('h3');
    element_name_head.innerHTML = name;
    element_name.appendChild(element_name_head);
    let element_chos = document.createElement('button');
    element_chos.setAttribute('class', 'button_select button_select_select')
    element_chos.innerHTML = 'Auswählen';
    let element_edit = document.createElement('button');
    element_edit.setAttribute('class', 'button_select button_select_edit')
    element_edit.innerHTML = 'Bearbeiten';
    let element_dele = document.createElement('button');
    element_dele.setAttribute('class', 'button_select button_select_delete')
    element_dele.innerHTML = 'Löschen';

    container.appendChild(element_name);
    container.appendChild(element_chos);
    container.appendChild(element_edit);
    container.appendChild(element_dele);

    return container;
}

function manual_assign() {
    console.log("FILL MANUAL")
    if($(ELEMENT_CONTENT_SELECTATTENDEES).is(':visible')){
        console.log("ALREADY LOADED")
        $(ELEMENT_CONTENT_SELECTATTENDEES).hide();
    } else if(GLOBAL_listFileName === '') {
        console.log("NO ATTENDEE LIST LOADED")
    } else {
        console.log('POSSIBLE')
        $(ELEMENT_CONTENT_SELECTATTENDEES).empty();
        $(ELEMENT_CONTENT_SELECTATTENDEES).show();

        //$(ELEMENT_CONTENT_SELECTATTENDEES).append(document.createElement('h3'));

        //$('#list_showPlan h3').html(GLOBAL_listFileName.split('.')[0]);
        let i = 1;
        for (let attendeeName of GLOBAL_listData['attendees']) {
            if (typeof (GLOBAL_assignment[attendeeName]) === 'undefined') {
                GLOBAL_assignment[attendeeName] = '';
            }

            let container = document.createElement('div');
            container.setAttribute('id', 'select_attendee_'+i);
            container.setAttribute('class', 'select select_attendee');
            //let elementName = document.createElement('div');
            //elementName.setAttribute('class', 'select_name selectAttendee_name');
            let elementNameText = document.createElement('h3');
            elementNameText.innerHTML = attendeeName;
            //elementName.appendChild(elementNameText);
            container.appendChild(elementNameText);
            let elementButton = document.createElement('button');
            elementButton.innerHTML = 'auswählen';
            elementButton.setAttribute('class', 'button_select_select');
            container.appendChild(elementButton);
            //container.appendChild(document.createElement('div').appendChild(elementButton));
            $(ELEMENT_CONTENT_SELECTATTENDEES).append(container);
            i++;
        }

        $('.button_select_select').click(function (){
            //let attendeeName = this.parentNode.children.item(0).children.item(0).textContent;
            let attendeeName = this.parentNode.children.item(0).textContent;
            if (GLOBAL_assignment[attendeeName] === '') {
            } else {
                SeatGrid.unset_seat_NEW(document.getElementById(GLOBAL_assignment[attendeeName]));
                GLOBAL_assignment[attendeeName] = '';
            }

            $('.seat').click(function (){
                $('.seat').unbind('click');
                let seatNumber = (this.id).split('_')[1];
                console.log(this.innerHTML);
                console.log(GLOBAL_assignment)
                GLOBAL_assignment[this.innerHTML] = '';
                SeatGrid.set_seat(seatNumber, attendeeName);
            });
        });
    }
}




//TO-DO: mann kann die save_ functions bestimmt noch zusammenfassen mit parametern
function create_json(type, filename, data) {
    return {
        "jsonType": type,
        "fileName": filename,
        "jsonData": data
    }
}

function save_plan() {
    let layoutName = $(ELEMENT_INPUT_CREATEPLAN_NAME).val();
    if(!validate_text_input(layoutName, ELEMENT_TEXT_CREATEPLAN_MESSAGE, false)) {
        console.log('LAYOUT NAME INVALID'); return;
    }

    let seatHeight = $(ELEMENT_INPUT_CREATEPLAN_SIZE).val();
    let gridCols =   $(ELEMENT_INPUT_CREATEPLAN_COLS).val();
    let gridRows =   $(ELEMENT_INPUT_CREATEPLAN_ROWS).val();

    
    console.log('SAVING LAYOUT')
    let grid = $(ELEMENT_GRID_CREEATEPLAN).children();
    console.log(grid)
    let layoutSeats = [];
    let createdPriority = [];
    let outPriority = [];

    let numberOfCells = 0;
    let numberOfSeats = 1;
    
    for (let e of grid) {
        if (e.className === 'create_seat') {
            let prio = 0;
            try {
                prio = $('#' + e.id + ' input').val();
                prio = parseInt(prio);
                console.log(prio)
                if(isNaN(prio) || prio < 1) {
                    throw new Error('');
                }
                prio--;
            } catch (Error) {
                set_save_message(ELEMENT_TEXT_CREATEPLAN_MESSAGE, 'ERROR', 'Prioritäten Verteilung Ungültig!')
                return;
            }


            layoutSeats[numberOfCells] = 'seat';
            createdPriority.push([($('#' + e.id + ' input').val()) - 1, numberOfCells + 1])
            //createdPriority[($('#' + e.id + ' input').val()) - 1] = numberOfCells + 1;
        } else {
            layoutSeats[numberOfCells] = 'none';
        }
        numberOfCells++;
    }
    console.log(createdPriority);
    
    createdPriority.sort(function(a, b) {
        //Numerisches sortieren nach erster Spalte
        if (a[0] === b[0]) {
            return 0;
        }
        else {
            return (a[0] < b[0]) ? -1 : 1;
        }
    });

    createdPriority.forEach(function(pair) {
        outPriority.push(pair[1])
    });

    console.log(outPriority);
    let jsonData = {
            "roomName": layoutName, 
            "layoutGrid": {
                "seatHeight": seatHeight,
                "gridCols": gridCols,
                "gridRows": gridRows 
            },
            "layoutSeats": layoutSeats,
            "layoutPriority": outPriority
    }
    //console.log(JSON.stringify(outJSON));
    save_data(create_json('plans', layoutName, jsonData), ELEMENT_TEXT_CREATEPLAN_MESSAGE);
}
function save_assignment() {
    
    let layoutName = $(ELEMENT_BUTTON_ASSIGN_SAVE_NAME).val();
    if(!validate_text_input(layoutName,ELEMENT_TEXT_ASSIGN_SAVE_MESSAGE, false)) {
        console.log('ASSIGNMENT NAME INVALID'); return;
    }

    let assignment = [];
    for (let keyAttendee in GLOBAL_assignment) {
        let valSeatId = GLOBAL_assignment[keyAttendee]
        if (valSeatId !== ''){
            assignment.push([Number(valSeatId.split('_')[1]), keyAttendee]);
        }
    }

    
    let jsonData = {
        'planReference': GLOBAL_planFileName,
        'attendeeReference': GLOBAL_listFileName,
        'assignment': assignment
    };

    console.log(jsonData)
    
    save_data(create_json('assignedPlans', layoutName, jsonData), ELEMENT_TEXT_ASSIGN_SAVE_MESSAGE)
}


function save_list(newList) {
    let listName = $(ELEMENT_INPUT_CREATELIST_NAME).val()
    if(!validate_text_input(listName, ELEMENT_TEXT_CREATELIST_MESSAGE, false)) {
        console.log('LIST NAME INVALID'); return;
    }

    let expirationTimeStamp = Number($(ELEMENT_INPUT_CREATELIST_DURATION).val());
    let jsonData = {
            'listname': listName,
            'attendees': newList,
            'expirationStamp': expirationTimeStamp
    };

    console.log(jsonData)
    save_data(create_json('attendeeLists', listName, jsonData), ELEMENT_TEXT_CREATELIST_MESSAGE);
}

function validate_text_input(textInput, messageElement, onlyAlphaRegex) {
    if(textInput.length < 3) {
        console.log('Texteingabe muss länger als 2 Zeichen sein');
        set_save_message(messageElement, 'ERROR', 'Texteingabe muss länger als 2 Zeichen sein!' );
        return false;
    } else if(textInput.length > 32) {
        console.log('Texteingabe muss kürzer als 32 Zeichen sein');
        set_save_message(messageElement, 'ERROR', 'Texteingabe muss kürzer als 32 Zeichen sein' );
        return false;
    } else if(onlyAlphaRegex && textInput.match(REGEX_ONLY_ALPHA)) {
        //Okay, aus irgendeinem mir unbekannten Grund matcht das REGEX uppercase letters, ist aber nicht schlimm da Namen eh nur einen uppercase am anfang haben
        console.log('Texteingabe darf nur aus Buchstaben bestehen');
        set_save_message(messageElement, 'ERROR', 'Texteingabe darf nur aus Buchstaben bestehen' );
        return false;
    } else if(!onlyAlphaRegex && textInput.match(REGEX_NO_SPECIAL_CHARS)) {
        console.log('Texteingabe darf keine special characters haben (außer _ und -)');
        set_save_message(messageElement, 'ERROR', 'Texteingabe darf keine special characters haben (außer _ und -)' );
        return false;
    }
    return true;
}

function validate_number_input(element, min, max) {
    console.log(element)
    /*$(element).on('change', function (){
        let numberInput = parseInt(this.value)
        if(isNaN(numberInput)) {
            this.value = 1
        }
        if(numberInput > max) {
            this.value = max;
        }
        if(numberInput < min) {
            this.value = min;
        }
    });*/
    element.addEventListener('change', function(){
        console.log('!!! CHANGED SOMETHING !!!')
        let numberInput = parseInt(this.value)
        if(isNaN(numberInput)) {
            this.value = 1
        }
        if(numberInput > max) {
            this.value = max;
        }
        if(numberInput < min) {
            this.value = min;
        }
    });
}

function set_save_message(element, status, message) {
    if(status === 'SUCCESS') {
        $(element).css('color', '#2D2')
        $(element).html('Speichern erfolgreich!');
    } else if(status === 'ERROR_SERVER') {
        $(element).css('color', '#D22')
        $(element).html('SERVER FEHLER: ' + message);
    }
     else {
        $(element).css('color', '#D22')
        $(element).html(message);
    }
}

function format_attendee_name(attendeeName, seperator) {
    let splitArray = attendeeName.split(seperator);
    attendeeName = '';
    for (let i = 0; i < splitArray.length; i++) {
        let e = splitArray[i];
        console.log('--- SPLIT ---')
        console.log(e)
        if (e === '') {continue};
        e = e[0].toUpperCase() + e.slice(1)
        attendeeName += (e + seperator);
    }
    attendeeName = attendeeName.slice(0, -1);  
    return attendeeName
}

function check_for_duplicates(list, newVal) {
    for (let i = 0; i < list.length; i++) {
        if(list[i] === newVal) {
            console.log('DUPLICATE!')
            return true;
        }
    }
    console.log('NO DUPLICATE')
    return false;
}

function add_attendee_to_list(attendeeName) {
    attendeeName = attendeeName.toLowerCase();
    if(!validate_text_input(attendeeName, ELEMENT_TEXT_CREATELIST_MESSAGE, true)) {
        console.log('ATTENDEE NAME INVALID'); return;
    }

    attendeeName = format_attendee_name(attendeeName, ' ');
    attendeeName = format_attendee_name(attendeeName, '-');

    console.log(attendeeName)
    if(check_for_duplicates(GLOBAL_newList, attendeeName)) {
        set_save_message(ELEMENT_TEXT_CREATELIST_MESSAGE, 'ERROR', 'Teilnehmername schon in der Liste aufzufinden'); return;
    }
    if(attendeeName.length < 3) {
        set_save_message(ELEMENT_TEXT_CREATELIST_MESSAGE, 'ERROR', 'Ungültige Eingabe'); return;
    }

    set_save_message(ELEMENT_TEXT_CREATELIST_MESSAGE, '', '');

    let n = GLOBAL_newList.push(attendeeName);
    console.log(GLOBAL_newList);

    let container = document.createElement('div');
    container.setAttribute('id', 'createList_item_' + n);
    container.setAttribute('class', 'createList_item');
    container.setAttribute('title', attendeeName)

    let nHead = document.createElement('h3');
    nHead.setAttribute('id', 'enum_createListItem_' + n);
    nHead.setAttribute('class', 'enum_createListItem');
    nHead.innerHTML = n + '.';

    let nameField = document.createElement('input');
    nameField.setAttribute('id', 'text_createListItem_' + n);
    nameField.setAttribute('class', 'text_createListItem');
    nameField.setAttribute('type', 'text');
    nameField.setAttribute('value', attendeeName);

    let buttonRemove = document.createElement('button');
    buttonRemove.setAttribute('id', 'button_createList_remove_' + n);
    buttonRemove.setAttribute('class', 'button_createList_remove');
    buttonRemove.innerHTML = 'Entfernen';
    

    container.appendChild(document.createElement('div'));
    container.appendChild(nHead);
    container.appendChild(nameField);
    container.appendChild(buttonRemove);
    
    buttonRemove.addEventListener('click', function(){
        remove_attendee_from_list(this.id)
    });

    nameField.addEventListener('change', function(n){
        itemIndex = this.id
        itemIndex = Number(itemIndex.slice(-1));
        console.log('Change Name ' + itemIndex)

        changeName = this.value;
        changeName = format_attendee_name(changeName, ' ');
        changeName = format_attendee_name(changeName, '-');

        console.log(changeName)

        if(!validate_text_input(changeName, '#' + this.id, true)) {
            console.log('ATTENDEE NAME INVALID');
            this.value = GLOBAL_newList[itemIndex -1];
            this.style.color = '#dddddd';
        } else if(check_for_duplicates(GLOBAL_newList, changeName)) {
            set_save_message(ELEMENT_TEXT_CREATELIST_MESSAGE, 'ERROR', 'Teilnehmername schon in der Liste aufzufinden');
            this.value = GLOBAL_newList[itemIndex -1];
        }
        else {
            //asdf11
 
            this.value = changeName;
            GLOBAL_newList[itemIndex -1] = changeName;
        }
    });

    document.getElementById('text_createList_new').value = '';
    $(ELEMENT_LIST_CREATELIST).append(container);
}
function remove_attendee_from_list(elementId) {
    let itemIndex = elementId;
    itemIndex = Number(itemIndex.slice(-1));
    console.log('REMOVE ATTENDEE AT INDEX: ' + itemIndex);

    console.log($(ELEMENT_LIST_CREATELIST).children())
    
    document.getElementById(elementId).parentNode.remove();

    console.log(GLOBAL_newList);
    GLOBAL_newList.splice(itemIndex -1, 1);
    console.log(GLOBAL_newList);

    console.log($(ELEMENT_LIST_CREATELIST).children())


    createList_update_enumaration(itemIndex);

    console.log('click');
}
function createList_update_enumaration(removedIndex) {
    removedIndex ++;

    let attendeeList = $(ELEMENT_LIST_CREATELIST).children();
    
    for(removedIndex; removedIndex <= attendeeList.length +1; removedIndex++) {
        console.log('UPDATING ATTENDEE : #createList_item_' + removedIndex)
        let newIndex = removedIndex-1;
        console.log('CHANGING TO: ' + newIndex)

        //!Jquery funktioniert hier aus irgendeinem beschissenen grund nur einmal, warum auch immer?!?!
        document.getElementById('createList_item_' + removedIndex).id = 'createList_item_' + newIndex;
        document.getElementById('enum_createListItem_' + removedIndex).innerHTML = newIndex + '.';
        document.getElementById('enum_createListItem_' + removedIndex).id = 'enum_createListItem_' + newIndex;
        document.getElementById('button_createList_remove_'+removedIndex).id = 'button_createList_remove_' + newIndex;
        document.getElementById('text_createListItem_' + removedIndex).id = 'text_createListItem_' + newIndex;
        
        /*
        $('#createList_item_'+removedIndex).attr('id', '#createList_item_'+newIndex);
        $('#enum_createListItem_'+removedIndex).html(newIndex+'.')
        $('#enum_createListItem_'+removedIndex).attr('id', '#enum_createListItem_'+newIndex);
        $('#button_createList_remove_'+removedIndex).attr('id', '#button_createList_remove_'+newIndex);
        $('#text_createListItem_'+removedIndex).attr('id', '#text_createListItem_'+newIndex);
        */
    }
    console.log('NEW DOM STRUCTURE:')
    console.log(attendeeList)
}

async function edit_list(fileName) {
    let list = []
    try {
        list = await getJSON('./Data/attendeeLists/'+fileName+'.json');
    } catch (e) {
        set_save_message(ELEMENT_TEXT_CREATELIST_MESSAGE, 'ERROR', 'Liste konnte nicht ausgewählt werden');
        return;
    }
    console.log(list);
    list['attendees'].forEach(function (attendee) {
        add_attendee_to_list(attendee);
    });
    $(ELEMENT_INPUT_CREATELIST_NAME).val(list['listname']);

}

async function make_groups() {
    $(ELEMENT_TEXT_GROUPS_MESSAGE).empty();
    $(ELEMENT_BOX_GROUPS).empty();
    let name = $('select' + ELEMENT_INPUT_GROUPS_LIST + ' option:checked').val();
    let amount = $(ELEMENT_INPUT_GROUPS_NUMBER).val();
    let type = $(ELEMENT_INPUT_GROUPS_TYPE).val();
    let list = undefined
    let groups = [];
    try {
        list = await getJSON('./Data/attendeeLists/'+name);
        console.log(list = shuffle(list['attendees']));
    } catch (e) {
        set_save_message(ELEMENT_TEXT_GROUPS_MESSAGE, 'ERROR', 'Liste konnte nicht ausgewählt werden');
        return;
    }
    if(list.length < 2) {
        set_save_message(ELEMENT_TEXT_GROUPS_MESSAGE, 'ERROR', 'Ungültige Liste ausgewählt');
        return;
    }
    console.log(type)


    if(type == 1) { //Anzahl Gruppen

        if (Math.floor(list.length / amount) < 2) {
            set_save_message(ELEMENT_TEXT_GROUPS_MESSAGE, 'ERROR', "Anzahl Gruppen ist zu hoch! Automatische Anpassung...");
            amount = Math.floor(list.length / 2);
        }

        for (let i = 0; i < amount; i++) {
            groups.push([]);
        }
        for (let i = 0; i < list.length; i++) {
            groups[i%amount].push(list[i]);
        }

    } else if(type == 0) { //Teilnehmer pro Gruppe
        if (list.length / amount < 2) {
            set_save_message(ELEMENT_TEXT_GROUPS_MESSAGE, 'ERROR', "Zu hohe Teilnehmerzahl pro Gruppe! Automatische Anpassung...");
            amount = Math.floor(list.length / 2);
        }

        let nGroups = Math.ceil(list.length / amount);

        for (let i = 0; i < nGroups; i++) {
            groups.push([]);
        }
        for (let i = 0; i < list.length; i++) {
            groups[Math.floor(i / amount)].push(list[i]);
        }

    } else {return;}

    let i = 1;
    groups.forEach(function (group) {
        $(ELEMENT_BOX_GROUPS).append(return_table(group, i))
        i++;
    });

    console.log(groups);
}

function return_table(group, n) {
    let outTable = document.createElement('table');

    let thead = document.createElement('thead');
    outTable.appendChild(thead);

    let tr = document.createElement('tr');
    thead.appendChild(tr);

    let td = document.createElement('td');
    td.innerHTML = 'GRUPPE ' + n;
    tr.appendChild(td);

    let tbody = document.createElement('tbody');
    outTable.appendChild(tbody);

    group.forEach(function (member){
        let tr = document.createElement('tr')
        tbody.appendChild(tr);
        let td = document.createElement('td')
        td.innerHTML = member;
        tr.appendChild(td);
    });
    outTable.setAttribute('class', 'table_group')
    return outTable
}

function load_lists () {
    get_files('attendeeLists').then(function (list){
        let i = 1;
        list[0].forEach(function (file_name) {
            $(ELEMENT_INPUT_GROUPS_LIST).append(return_groupOption(file_name));
            i++;
        });
    });
}

function return_groupOption(file_name) {
    let option = document.createElement('option');
    option.setAttribute('value', file_name);
    option.innerHTML = file_name.split('.json')[0];

    return option;
}

function switch_menu(menuType) {
    //smarker
    console.log("Switching Menu: " + menuType);

    GLOBAL_lastPage = GLOBAL_currentPage;
    GLOBAL_currentPage = menuType;

    $(ELEMENT_MENU_SELECTLIST).hide();
    $(ELEMENT_MENU_SHOWPLAN).hide();
    $(ELEMENT_MENU_SELECTPLAN).hide();
    $(ELEMENT_MENU_CREATEPLAN).hide();
    $(ELEMENT_MENU_SELECTASSIGNMENT).hide();
    $(ELEMENT_MENU_CREATELIST).hide();
    $(ELEMENT_MENU_GROUPTOOLS).hide();


    switch (menuType) {
        case 'MAIN':
            //TO-DO: ehhhhh
            $(ELEMENT_MENU_SHOWPLAN).show();
            $(ELEMENT_CONTENT_SELECTATTENDEES).hide();
            if((GLOBAL_listFileName !== '') && (GLOBAL_planFileName !== '')) {
                $(ELEMENT_BUTTON_ASSIGN_AUTO).prop('disabled', false);
                $(ELEMENT_BUTTON_ASSIGN_MANUAL).prop('disabled', false);
                $(ELEMENT_BUTTON_ASSIGN_SAVE).prop('disabled', false);
            } else {
                $(ELEMENT_BUTTON_ASSIGN_AUTO).prop('disabled', true);
                $(ELEMENT_BUTTON_ASSIGN_MANUAL).prop('disabled', true);
                $(ELEMENT_BUTTON_ASSIGN_SAVE).prop('disabled', true);
            }
            break;
        case 'SELECT_LIST':
            $(ELEMENT_CONTENT_SELECTLIST).empty();
            $(ELEMENT_MENU_SELECTLIST).show();
            load_select('attendeeLists', 'list');
            break;
        case 'SELECT_PLAN':
            $(ELEMENT_CONTENT_SELECTPLAN).empty();
            $(ELEMENT_MENU_SELECTPLAN).show();
            load_select('plans', 'plan');
            break;
        case 'SELECT_ASSIGNED':
            $(ELEMENT_CONTENT_SELECTASSIGNMENT).empty();
            $(ELEMENT_MENU_SELECTASSIGNMENT).show();
            load_select('assignedPlans', 'assignment');
            break;
        case 'SHOW_PLAN': //OUTDATED: now MAIN!
            //$(ELEMENT_SHOW_PLAN).show();
            //$(ELEMENT_SELECT_ATTENDEE).hide();
            //$(ELEMENT_INPUT_FILL_MANUAL_SAVE_CLASS).hide();
            break;
        case 'CREATE_PLAN':
            $(ELEMENT_MENU_CREATEPLAN).show();
            break;
        case 'CREATE_LIST':
            $(ELEMENT_MENU_CREATELIST).show();
            break;
        case 'GROUPTOOLS':
            $(ELEMENT_MENU_GROUPTOOLS).show();
            $(ELEMENT_INPUT_GROUPS_LIST).empty();
            load_lists();
            break;
        default:
            break;
    }
}

//GLOBAL RESSOURCES
var GLOBAL_currentPage = 'MAIN';
var GLOBAL_lastPage = 'MAIN';
var GLOBAL_listData = [];
var GLOBAL_listFileName = '';
var GLOBAL_planFileName = '';
var GLOBAL_priority = [];
var GLOBAL_assignment = [];
var GLOBAL_newList = [];
var GLOBAL_createLayout;
var GLOBAL_css = document.styleSheets[1]['cssRules'];

//CSSRULE INDEXES
const CSSRULE_SHOWPLAN_GRID = 1;
const CSSRULE_SHOW_SEAT = 3;
const CSSRULE_CREATEPLAN_GRID = 2;
const CSSRULE_CREATE_SEAT_NONE = 7;
const CSSRULE_CREATE_SEAT = 8;

//SWITCHMENU ELEMENTS
const ELEMENT_BUTTON_SWITCHMENU_MAIN = '#button_switchMenu_main';
const ELEMENT_BUTTON_SWITCHMENU_SELECTPLAN = '#button_switchMenu_plan';
const ELEMENT_BUTTON_SWITCHMENU_SELECTLIST = '#button_switchMenu_list';
const ELEMENT_BUTTON_SWITCHMENU_BACK = '#button_switchMenu_back';
const ELEMENT_BUTTON_SIWTCHMENU_GROUPTOOLS = '#button_switchMenu_group';

//MENU DIVS ELEMENTS
const ELEMENT_MENU_SELECTPLAN = '#menu_select_plan';
const ELEMENT_MENU_SELECTLIST = '#menu_select_list';
const ELEMENT_MENU_SELECTASSIGNMENT = '#menu_select_assignment';
const ELEMENT_MENU_SHOWPLAN = '#menu_showPlan';
const ELEMENT_MENU_CREATEPLAN = '#menu_createPlan';
const ELEMENT_MENU_GROUPTOOLS = '#menu_group';

//SELECT CONTENT ELEMENTS
const ELEMENT_CONTENT_SELECT_ = '#content_select_';
const ELEMENT_CONTENT_SELECTLIST = '#content_select_list';
const ELEMENT_CONTENT_SELECTPLAN = '#content_select_plan';
const ELEMENT_CONTENT_SELECTATTENDEES = '#content_select_attendees';
const ELEMENT_CONTENT_SELECTASSIGNMENT = '#content_select_assignment';

//BAR DIVS ELEMENTS
const ELEMENT_BAR_SHOWPLAN_SAVE = '#bar_showPlan_save';

//BUTTONS CREATE ELEMENTS
const ELEMENT_BUTTON_CREATE_PLAN = '#button_select_plan_create';
const ELEMENT_BUTTON_CREATE_ASSIGNMENT = 'undefined!';
const ELEMENT_BUTTON_CREATE_LIST = '#button_select_list_create';

//BUTTON SHOW ASSIGN PLAN ELEMENTS
const ELEMENT_BUTTON_ASSIGN_AUTO = '#button_showPlan_autoAssign';
const ELEMENT_BUTTON_ASSIGN_MANUAL = '#button_showPlan_manualAssign';
const ELEMENT_BUTTON_ASSIGN_LOAD = '#button_showPlan_loadAssign';
const ELEMENT_BUTTON_ASSIGN_SAVE = '#button_showPlan_saveAssign';
const ELEMENT_BUTTON_ASSIGN_SAVE_CONFIRM = '#button_saveAssign';
const ELEMENT_BUTTON_ASSIGN_SAVE_NAME = '#input_saveAssign';
const ELEMENT_TEXT_ASSIGN_SAVE_MESSAGE = '#message_saveAssign';

//CREATE PLAN ELEMENTS
const ELEMENT_BUTTON_CREATEPLAN_CREATELAYOUT = '#button_createPlan_createLayout';
const ELEMENT_BUTTON_CREATEPLAN_SAVELAYOUT = '#button_createPlan_saveLayout';
const ELEMENT_BUTTON_CREATEPLAN_RESETLAYOUT = '#button_createPlan_resetLayout';
const ELEMENT_INPUT_CREATEPLAN_NAME = '#text_createPlan_name';
const ELEMENT_INPUT_CREATEPLAN_COLS = '#number_createPlan_cols';
const ELEMENT_INPUT_CREATEPLAN_ROWS = '#number_createPlan_rows';
const ELEMENT_INPUT_CREATEPLAN_SIZE = '#number_createPlan_seatSize';
const ELEMENT_TEXT_CREATEPLAN_MESSAGE = '#message_savePlan';

//CREATE LIST ELEMENTS
const ELEMENT_MENU_CREATELIST = '#menu_createList';
const ELEMENT_LIST_CREATELIST = '#list_createList';
const ELEMENT_INPUT_CREATELIST_DURATION = '#select_createList_duration';
const ELEMENT_INPUT_CREATELIST_NAME = '#text_createList_name';
const ELEMENT_INPUT_CREATELIST_SAVE = '#buttons_createList_save';
const ELEMENT_INPUT_CREATELIST_ADD = '#button_createList_newAdd';
const ELEMENT_INPUT_CREATELIST_NEW_ATTENDEE = '#text_createList_new';
const ELEMENT_TEXT_CREATELIST_MESSAGE = '#message_saveList';

//GROUP TOOL ELEMENTS
const ELEMENT_BOX_GROUPS = '#box_groups';
const ELEMENT_INPUT_GROUPS_LIST = '#select_groupTools_list';
const ELEMENT_INPUT_GROUPS_NUMBER = '#number_groupTools_size';
const ELEMENT_INPUT_GROUPS_TYPE = '#select_groupTools_type';
const ELEMENT_BUTTON_GROUPS_CALC = '#button_groupTools_calculate';
const ELEMENT_TEXT_GROUPS_MESSAGE = '#message_makeGroups';

//GRID ELEMENTS
const ELEMENT_GRID_SHOWPLAN = '#grid_showPlan';
const ELEMENT_GRID_CREEATEPLAN = '#grid_createPlan';

//TEXT ELEMENTS
const ELEMENT_TEXT_SHOWPLAN_HEAD = '#text_showPlan_head';
const ELEMENT_TEXT_SHOWPLAN_LISTNAME = '#text_showPlan_listName';

//REGEX PATTERNS
const REGEX_NO_SPECIAL_CHARS = /[!"#$%&'()*+,./:;<=>?@^`{|}~öÖäÄüÜ]/g
const REGEX_ONLY_ALPHA = /[0-9!-"#$%&'()*+,./:;<=>?@^`{|}~]/g

$(document).ready(function(){
    $(ELEMENT_BAR_SHOWPLAN_SAVE).hide();
    switch_menu('MAIN');


    //DELETE LATER
    
        map = new Map([

        ]);
        map.set(1, 'wert')
        map.set(5, 'wert')
        map.set(3, 'wert 2')

            console.log(Array.from(map).sort());
    
    //END

    $(ELEMENT_BUTTON_SWITCHMENU_SELECTPLAN).click(function (){
        switch_menu('SELECT_PLAN')
    })
    $(ELEMENT_BUTTON_SWITCHMENU_SELECTLIST).click(function (){
        switch_menu('SELECT_LIST')
    })
    $(ELEMENT_BUTTON_SWITCHMENU_MAIN).click(function (){
        switch_menu('MAIN')
    })
    $(ELEMENT_BUTTON_SWITCHMENU_BACK).click(function (){
        switch_menu(GLOBAL_lastPage)
    })
    $(ELEMENT_BUTTON_CREATE_PLAN).click(function (){
        switch_menu('CREATE_PLAN');
    })

    $(ELEMENT_BUTTON_CREATE_LIST).click(function(){
        switch_menu('CREATE_LIST');
    })
    $(ELEMENT_BUTTON_SIWTCHMENU_GROUPTOOLS).click(function(){
        switch_menu('GROUPTOOLS');
    })

    $(ELEMENT_BUTTON_ASSIGN_MANUAL).click(function () {
        manual_assign();
    });
    $(ELEMENT_BUTTON_ASSIGN_AUTO).click(function (){
        if (GLOBAL_listFileName !== '') {
            fill_plan(true, GLOBAL_listData['attendees']);
        } else {
            console.log("NO ATTENDEE LIST LOADED")
        }
    });
    $(ELEMENT_BUTTON_ASSIGN_LOAD).click(function (){
        switch_menu('SELECT_ASSIGNED');
    });
    $(ELEMENT_BUTTON_ASSIGN_SAVE).click(function (){
        if ($(ELEMENT_BAR_SHOWPLAN_SAVE).is(':hidden')) {
            $(ELEMENT_BAR_SHOWPLAN_SAVE).show();
            this.className ="saveAssign_toggled"
        } else {
            $(ELEMENT_BAR_SHOWPLAN_SAVE).hide();
            this.className ="";
        }
    });
    $(ELEMENT_BUTTON_ASSIGN_SAVE_CONFIRM).click(function () {
        save_assignment();
    });


    $(ELEMENT_BUTTON_CREATEPLAN_CREATELAYOUT).click(function () {
        let cols = $(ELEMENT_INPUT_CREATEPLAN_COLS).val();
        let rows = $(ELEMENT_INPUT_CREATEPLAN_ROWS).val();
        let size = $(ELEMENT_INPUT_CREATEPLAN_SIZE).val();

        $(ELEMENT_INPUT_CREATEPLAN_COLS).prop('disabled', true);
        $(ELEMENT_INPUT_CREATEPLAN_ROWS).prop('disabled', true);
        //$(ELEMENT_INPUT_CREATEPLAN_SIZE).prop('disabled', true);

        creatorGrid_createLayout(cols, rows, size);
    });

    $(ELEMENT_BUTTON_CREATEPLAN_RESETLAYOUT).click(function (){
        $(ELEMENT_GRID_CREEATEPLAN).empty();
        $(ELEMENT_BUTTON_CREATEPLAN_CREATELAYOUT).show();
        $(ELEMENT_BUTTON_CREATEPLAN_SAVELAYOUT).hide();
        $(ELEMENT_BUTTON_CREATEPLAN_RESETLAYOUT).hide();

        $(ELEMENT_INPUT_CREATEPLAN_COLS).prop('disabled', false);
        $(ELEMENT_INPUT_CREATEPLAN_ROWS).prop('disabled', false);
    });

    validate_number_input($(ELEMENT_INPUT_CREATEPLAN_SIZE).get(0), 75, 255)
    validate_number_input($(ELEMENT_INPUT_CREATEPLAN_COLS).get(0), 1, 16)
    validate_number_input($(ELEMENT_INPUT_CREATEPLAN_ROWS).get(0), 1, 16)


    $(ELEMENT_BUTTON_CREATEPLAN_SAVELAYOUT).click(function () {
        save_plan();
    });

    $(ELEMENT_INPUT_CREATELIST_ADD).click(function() {
        add_attendee_to_list($(ELEMENT_INPUT_CREATELIST_NEW_ATTENDEE).val());
    });
    $(ELEMENT_INPUT_CREATELIST_NEW_ATTENDEE).on('keypress', function(key){
        if(key.which == 13) {
            console.log('ENTERED!');
            add_attendee_to_list($(ELEMENT_INPUT_CREATELIST_NEW_ATTENDEE).val());
        }
    });
    $(ELEMENT_INPUT_CREATELIST_SAVE).click(function(){
        save_list(GLOBAL_newList);
    });

    $(ELEMENT_BUTTON_GROUPS_CALC).click(function () {
        make_groups();
    })
});