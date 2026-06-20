<?php
function get_assignmentTable($filePath) {
    try {
        error_reporting(E_ERROR | E_PARSE);
        if(!$table = file_get_contents($filePath)){
            throw new ErrorException();
        }
        $table = json_decode($table, true);
    } catch (Exception $exc) {
        echo 'ERROR_SERVER: ASSIGNMENT TABLE COULD NOT BE LOADED!';
        die();
    }
    return $table;
}
?>
