<?php
//TO-DO: expiration check
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo "ERROR_SERVER: NOT POST";
} elseif (!isset($_POST['menuName'])) {
    echo 'ERROR_SERVER: MENU NAME NOT DEFINED';
} elseif(
    $_POST['menuName'] !== 'plans' &&
    $_POST['menuName'] !== 'assignedPlans' &&
    $_POST['menuName'] !== 'attendeeLists'
) {
    echo 'ERROR_SERVER: INVALID MENU NAME';
} else {
    function return_directory(String $path) {
        $dataDir = scandir($path);
        $outArray = array();

        for ($i = 2; $i < count($dataDir); $i++) {
            if (!is_dir($childPath = ($path.'/'.$dataDir[$i]))) {
                $outArray[] = $dataDir[$i];
            }
        }
        return $outArray;
    }


    $dataPath = '../Data';

    $toJSON = array();

     $toJSON[] = return_directory($dataPath.'/'.$_POST['menuName']);  //.json
     echo json_encode($toJSON);
}
die();