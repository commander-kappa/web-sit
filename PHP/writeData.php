<?php
//TO-DO: namen und filename trennen :/
if (!($_SERVER['REQUEST_METHOD'] === 'POST')) {
    echo 'ERROR_SERVER: NOT POST';
} else {
    if (!(isset($_POST['jsonType']))) {
        echo 'ERROR_SERVER: NO JSON TYPE DEFINED';
    } elseif(!(isset($_POST['jsonData']))) {
        echo 'ERROR_SERVER: NO JSON DATA DEFINED';
    } elseif(!(isset($_POST['fileName']))) {
        echo 'ERROR_SERVER: NO FILE NAME DEFINED';
    } else {

        $JSON = $_POST['jsonData'];
        $TYPE = $_POST['jsonType'];
        $FILE_NAME = $_POST['fileName'];


        $regex = '-[!"#$%&\'()*+,./:;<=>?@^`{|}~]-';

        function validate_file_name($file_name, $regexPattern) {
            if(strlen($file_name) > 32 || strlen($file_name) < 3 || preg_match($regexPattern, $file_name) === 1){
                echo 'ERROR_SERVER: INVALID FILE NAME '.$file_name;
                die();
            }

        }

        validate_file_name($FILE_NAME, $regex);
        $FILE_NAME = str_replace(' ', '_', $FILE_NAME);

        //TO-DO: dir verlegen mit Data zsm
        require_once './_varDataPath.php';

        $dataDir = scandir($DATA_PATH.'/'.$TYPE);
        foreach ($dataDir as $file) {
            if ($file === $FILE_NAME.'.json') {
                echo 'ERROR_SERVER: FILE NAME "'.$FILE_NAME.'" ALREADY EXISTS';
                die();
            }
        }

        switch ($TYPE) {
            case 'plans':

                if(
                !isset($JSON['layoutGrid']) || 
                !isset($JSON['layoutSeats']) ||
                !isset($JSON['layoutGrid']['seatHeight']) ||
                !isset($JSON['layoutGrid']['gridCols']) ||
                !isset($JSON['layoutGrid']['gridRows']) ||
                !isset($JSON['layoutPriority'])
                ) {
                    echo 'ERROR_SERVER: JSON DATA STRUCTURE INVALID';
                    die();
                }

                $seatHeight = $JSON['layoutGrid']['seatHeight'];
                if ($seatHeight > 255 || $seatHeight < 70) {
                    echo 'ERROR_SERVER: INVALID SEAT HEIGHT('.$seatHeight.')';
                    die();
                }
                $gridCols = $JSON['layoutGrid']['gridCols'];
                if($gridCols > 16 || $gridCols < 1) {
                    echo 'ERROR_SERVER: INVALID COLS ('.$gridCols.')';
                    die();
                }
                $gridRows = $JSON['layoutGrid']['gridRows'];
                if($gridRows > 16 || $gridRows < 1) {
                    echo 'ERROR_SERVER: INVALID ROWS ('.$gridRows.')';
                    die();
                }
                $layoutSeats = $JSON['layoutSeats'];
                if(count($layoutSeats) != $gridRows * $gridCols) {
                    echo 'ERROR_SERVER: LAYOUT DOESNT FIT PARAMETERS!';
                    die();
                }

                $layoutPriority = $JSON['layoutPriority'];
                $debug = [];
                $prioLen = count($layoutPriority);

                for($i = 0; $i < $prioLen; $i++) {
                    $prio = array_shift($layoutPriority);
                    
                    if( (!ctype_digit($prio)) ||
                        ($prio < 1) ||
                        ($prio > $gridRows * $gridCols) ||
                        (array_search($prio, $layoutPriority) !== false)
                        ) {
                        echo 'ERROR_SERVER: PRIORITIES INVALID!';
                        die();
                    }
                    $debug[$i] = $prio;
                }
                break;

            case 'attendeeLists':

                if(
                    !isset($JSON['attendees']) || 
                    !isset($JSON['expirationStamp'])
                    ) {
                        echo 'ERROR_SERVER: JSON DATA STRUCTURE INVALID';
                        die();
                    }

                if (!(implode(',', array_unique($JSON['attendees'])) === implode(',', $JSON['attendees']))) {
                    echo 'ERROR_SERVER: LIST HAS DUPLICATE NAMES!';
                    die();
                }

                $ONE_WEEK = 60 * 60 * 24 * 7;
                
                try {
                    $stampLevel = intval($JSON['expirationStamp']);
                } catch(Exception $e) {
                    echo 'ERROR_SERVER: EXPIRATION LEVEL IS INVALID!';
                    die();
                }

                $expirationTimeStamp = time();

                switch($stampLevel) {
                    case 0:
                        $expirationTimeStamp += $ONE_WEEK; break;
                    case 1:
                        $expirationTimeStamp += $ONE_WEEK*2; break;
                    case 2:
                        $expirationTimeStamp += $ONE_WEEK*4; break;
                    case 3:
                        $expirationTimeStamp += $ONE_WEEK*12; break;
                    case 4:
                        $expirationTimeStamp += $ONE_WEEK*26; break;
                    case 5:
                        $expirationTimeStamp += $ONE_WEEK*52; break;
                    case 6:
                        $expirationTimeStamp += $ONE_WEEK*78; break;
                    default:
                        echo 'ERROR_SERVER: EXPIRATION LEVEL IS INVALID!';
                        die();                
                }
                $JSON['expirationStamp'] = $expirationTimeStamp;
                break;
            
            case 'assignedPlans':
                if(
                !isset($JSON['planReference']) || 
                !isset($JSON['attendeeReference']) ||
                !isset($JSON['assignment'])
                ) {
                    echo 'ERROR_SERVER: JSON DATA STRUCTURE INVALID';
                    die();
                }
                validate_file_name($JSON['planReference'], $regex);
                validate_file_name($JSON['attendeeReference'], $regex);

                if(!file_exists($DATA_PATH.'/attendeeLists/'.$JSON['attendeeReference'].'.json')) {
                    echo 'ERROR_SERVER: REFERENCED LIST "'.$JSON['attendeeReference'].'" DOES NOT EXIST!';
                    die();
                }
                if(!file_exists($DATA_PATH.'/plans/'.$JSON['planReference'].'.json')) {
                    echo 'ERROR_SERVER: REFERENCED PLAN "'.$JSON['attendeeReference'].'" DOES NOT EXIST!';
                    die();
                }

                //TO-DO: delete Later
                /* //OUTDATED: OLD TABLE
                $table = [];
                try {
                    $table =  json_decode(file_get_contents($DATA_PATH.'/assignmentTable.json'), true);
                } catch (Exception $exc) {
                    echo 'ERROR_SERVER: ASSIGNMENT TABLE COULD NOT BE LOADED!';
                    die();
                }

                $table['attendeeLists'][$JSON['attendeeReference']] = $FILE_NAME;
                $table['plans'][$JSON['planReference']] = $FILE_NAME;

                //var_dump($table);

                try {
                    file_put_contents( $DATA_PATH.'/assignmentTable.json', json_encode($table));
                } catch (Exception $exc) {
                    echo 'ERROR_SERVER: ASSIGNMENT TABLE COULD NOT BE UPDATED!';
                    die();
                }
                */

                require_once './_funcGetTable.php';
                require_once './_funcUpdateTable.php';

                $table = get_assignmentTable($DATA_PATH.'/assignmentTable.json');

                $table[$FILE_NAME] = [$JSON['planReference'], $JSON['attendeeReference']];

                update_assignmentTable($DATA_PATH.'/assignmentTable.json', json_encode($table));

                  //TO-DO: Sichern, dass keine toten referenzen im Table übrig bleiben???
                 // es kann passieren, dass der table hier ge-updated wird aber der plan unten nicht gespeichert wird

                //unset($JSON['planReference']); unset($JSON['attendeeReference']);

                break;

            default:
                echo 'ERROR_SERVER: INVALID JSON TYPE NAME: '.$TYPE;
                die();
        }



        try {
            file_put_contents('../Data/' . $TYPE . '/' . $FILE_NAME . '.json', json_encode($JSON));
        } catch (Exception $exc) {
            echo 'ERROR_SERVER: FILE COULD NOT BE SAVED!';
        }
        echo "SUCCESS: ".$TYPE." created";
    }
}
die();