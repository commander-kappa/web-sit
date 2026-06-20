<?php
function remove_file($originalFilePath, $binFilePath) {
    error_reporting(E_ERROR | E_PARSE);
    try {
        if(!rename($originalFilePath, $binFilePath)){
            throw new ErrorException();
        }
        else {
            echo 'SUCCESS: FILE REMOVED';
        }
    }
    catch (Exception $exc) {
        echo 'ERROR_SERVER: FILE COULD NOT BE REMOVED';
        die();
    }
}
?>