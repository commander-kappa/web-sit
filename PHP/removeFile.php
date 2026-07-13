<?php
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo "ERROR_SERVER: NOT POST";
} elseif (!isset($_POST['deleteFile'])) {
    echo 'ERROR_SERVER: NO FILE NAME DEFINED';
} elseif (!isset($_POST['fileType'])) {
    echo 'ERROR_SERVER: NO FILE TYPE DEFINED';
}
else {
    
    $fileType = $_POST['fileType'];

    if (!(
        ($fileType === 'plans') ||
        ($fileType === 'seats') ||
        ($fileType === 'lists')
    )) {
        echo 'ERROR_SERVER: INVALID FILE TYPE SET';
        die();
    }

    require_once './_varDataPath.php';
    require_once './_funcRemoveFile.php';
    require_once './_funcGetTable.php';
    require_once './_funcUpdateTable.php';

    $FILE_NAME = $_POST['deleteFile'];

    //TO-DO: function validate input auslagern????
    $regex = '-[!"#$%&\'()*+,./:;<=>?@^`{|}~]-';
    if(strlen($FILE_NAME) > 32 || strlen($FILE_NAME) < 3 || preg_match($regex, $FILE_NAME) === 1){
        echo 'ERROR_SERVER: INVALID FILE NAME '.$FILE_NAME;
        die();
    }



    if ($fileType === 'plans' ||
        $fileType === 'lists') {

        $table = get_meta($DATA_PATH.'/meta.json');

        $fType = 0; if($fileType === 'lists') {$fType = 1;}

        $tableKeys = array_keys($table);

        foreach ($tableKeys as $key) {
            if($table[$key][$fType] === $FILE_NAME) {
                remove_file($DATA_PATH.'/seats/'.$key.'.json', $DATA_PATH.'/_bin/seats/'.$key.'.json');
                unset($table[$key]);
            }
        }
        update_meta($DATA_PATH.'/meta.json', json_encode($table));
         //TO-DO: Sichern, dass keine toten referenzen im Table übrig bleiben???
        // es kann passieren, dass der table hier ge-updated wird aber der plan unten nicht gespeichert wird

    } else {
        $table = get_meta($DATA_PATH.'/meta.json');
        unset($table[$FILE_NAME]);
        update_meta($DATA_PATH.'/meta.json', json_encode($table));

    }


    $FILE_NAME .= '.json';

    remove_file($DATA_PATH.'/'.$fileType.'/'.$FILE_NAME, $DATA_PATH.'/_bin/'.$fileType.'/'.$FILE_NAME);

}
die();
