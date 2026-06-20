<?php
function update_assignmentTable($filePath, $content) {
    try {
        file_put_contents($filePath, $content);
    } catch (Exception $exc) {
        echo 'ERROR_SERVER: ASSIGNMENT TABLE COULD NOT BE UPDATED!';
        die();
    }
}
?>